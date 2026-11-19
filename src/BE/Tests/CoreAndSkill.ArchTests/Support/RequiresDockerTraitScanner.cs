using System.Text.RegularExpressions;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace CoreAndSkill.ArchTests.Support;

// Những gì phép dò cần biết về hạ tầng PostgreSQL của test. KHÔNG hằng hoá tên kiểu hay giá trị tên
// collection ở đây: cả hai đọc ra từ mã nguồn (Discover) — kiểu nào dựng container PostgreSQL thật thì
// là fixture, collection nào khai ICollectionFixture<fixture> thì là collection Docker. Thêm một fixture
// PostgreSQL thứ hai thì phép dò đi theo, không phải ai nhớ sửa danh sách.
//   - FixtureTypeNames : tên các kiểu fixture/hạ tầng dựng container (hoặc bọc một kiểu như vậy).
//   - CollectionNames  : giá trị `const string` của các collection chứa fixture đó.
//   - CollectionTypeNames : tên các kiểu [CollectionDefinition] chứa fixture đó.
//   - FactoryMethods   : với mỗi fixture, tên các method `static` trả về chính nó (vd StartAsync) — đường
//     "dùng fixture" không qua constructor hay IClassFixture.
internal sealed record DockerFixtureMarkers(
    IReadOnlySet<string> CollectionNames,
    IReadOnlySet<string> CollectionTypeNames,
    IReadOnlySet<string> FixtureTypeNames,
    IReadOnlyDictionary<string, IReadOnlySet<string>> FactoryMethods)
{
    // Dựng tay một bộ dấu cho ca canary: một collection, một fixture, không method nhà máy.
    public static DockerFixtureMarkers Of(string collectionName, string collectionTypeName, string fixtureTypeName)
        => new(
            new HashSet<string>(StringComparer.Ordinal) { collectionName },
            new HashSet<string>(StringComparer.Ordinal) { collectionTypeName },
            new HashSet<string>(StringComparer.Ordinal) { fixtureTypeName },
            new Dictionary<string, IReadOnlySet<string>>(StringComparer.Ordinal));
}

// Quét AST (Roslyn syntax), KHÔNG quét văn bản — docs/wiki-core/be/04-testing-strategy.md §2.4.
//
// Luật T9 (docs/RULES-BE.md §8): mọi test class dùng fixture PostgreSQL phải mang
// [Trait("Category", "RequiresDocker")]. Không có nó, `dotnet test --filter "Category!=RequiresDocker"`
// (lối loại trừ tường minh ở 04-testing-strategy.md §4.2) KHÔNG loại được lớp đó, nên trên máy dev
// không Docker nó đỏ ở bước dựng container — đúng kiểu hỏng gây hiểu nhầm nhất, vì thông báo nói về
// Docker chứ không nói về test. CI luôn có Docker nên CI xanh và không bắt được gì.
//
// "Fixture PostgreSQL" là gì — nhận bằng DẤU HIỆU MÁY ĐỌC ĐƯỢC, không bằng tên:
//   * một kiểu KHÔNG phải lớp test (không có [Fact]/[Theory]) mà thân nó nhắc tới `PostgreSqlBuilder` hay
//     `PostgreSqlContainer` (Testcontainers.PostgreSql), hoặc một chuỗi ảnh Docker `postgres:<tag>`, hoặc
//     một chuỗi kết nối `Host=…` không phải kiểu "cố ý không với tới" (`Port=1`, các test offline);
//   * bao đóng qua constructor: kiểu không phải lớp test, được khai trong IClassFixture<>/ICollectionFixture<>, mà
//     constructor nhận một fixture ở trên thì cũng là fixture (nó giữ container sống hộ).
// Một lớp TEST tự dựng container trong thân mình thì không phải fixture mà là chính kẻ phải mang Trait — với lớp test,
// chỉ định danh PostgreSqlBuilder/PostgreSqlContainer tính là bằng chứng (chuỗi ảnh/kết nối chỉ để nhận fixture).
//
// Các đường "dùng fixture" đều bắt, vì mỗi đường đều làm test chạm container:
//   1. [Collection("<tên>")] hoặc [Collection(<Kiểu>.Name)] của một collection chứa fixture.
//   2. Nhận fixture làm tham số constructor (kể cả primary constructor), hoặc khai IClassFixture<fixture>.
//   3. Tự dựng container trong thân lớp test (PostgreSqlBuilder/PostgreSqlContainer trực tiếp).
//   4. Gọi method nhà máy `static` của fixture (vd `InstallScriptCluster.StartAsync()`), `new Fixture(...)`,
//      hoặc khai trường/biến cục bộ có kiểu fixture. Gọi method `static` thuần (vd
//      `PostgresFixture.LocateScriptsDirectory()`, trả string) KHÔNG phải dùng container.
internal static class RequiresDockerTraitScanner
{
    public const string TraitCategoryKey = "Category";
    public const string RequiresDockerCategory = "RequiresDocker";

    // Đọc giá trị `const string` đầu tiên khai trong kiểu collection — tức chuỗi thật mà
    // [Collection(...)] và [CollectionDefinition(...)] cùng trỏ tới. Không thấy kiểu đó (đổi tên,
    // dời file) thì trả null, và test gọi nó phải đỏ thay vì lặng lẽ quét bằng một tên sai.
    public static string? TryReadCollectionName(string source, string collectionTypeName)
    {
        var root = CSharpSyntaxTree.ParseText(source).GetCompilationUnitRoot();

        foreach (var type in root.DescendantNodes().OfType<TypeDeclarationSyntax>())
        {
            if (!string.Equals(type.Identifier.Text, collectionTypeName, StringComparison.Ordinal))
                continue;

            foreach (var field in type.Members.OfType<FieldDeclarationSyntax>())
            {
                if (!field.Modifiers.Any(m => m.IsKind(SyntaxKind.ConstKeyword)))
                    continue;

                foreach (var declarator in field.Declaration.Variables)
                {
                    if (declarator.Initializer?.Value is LiteralExpressionSyntax literal
                        && literal.IsKind(SyntaxKind.StringLiteralExpression))
                        return literal.Token.ValueText;
                }
            }
        }

        return null;
    }

    // ===== Khám phá fixture từ mã nguồn =====

    // Tên kiểu của Testcontainers.PostgreSql mà một kiểu nhắc tới là dấu hiệu nó dựng container PostgreSQL thật.
    private static readonly IReadOnlySet<string> ContainerBuilderNames =
        new HashSet<string>(StringComparer.Ordinal) { "PostgreSqlBuilder", "PostgreSqlContainer" };

    // Chuỗi ảnh Docker của PostgreSQL: `postgres:18`, `docker.io/library/postgres:18`, `postgres@sha256:…`.
    private static readonly Regex PostgresImageLiteral = new(@"(^|/)postgres[:@]", RegexOptions.CultureInvariant);

    // Chuỗi kết nối Npgsql kiểu `Host=…`. `Port=1` là quy ước CỐ Ý KHÔNG VỚI TỚI của các test offline
    // (CoreWebApplicationFactory, OfflineCoreDbContext…): không có Docker nào ở đó — không tính là fixture.
    private static readonly Regex ConnectionStringLiteral =
        new(@"(^|;)\s*Host\s*=", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

    private static readonly Regex UnreachablePort =
        new(@"(^|;)\s*Port\s*=\s*1\s*(;|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

    // Đọc mọi nguồn một lượt, trả về dấu hiệu máy đọc được của hạ tầng PostgreSQL. Không thấy fixture nào
    // thì tập rỗng — và test gọi nó phải đỏ (T6), không lặng lẽ quét bằng tập rỗng.
    public static DockerFixtureMarkers Discover(IEnumerable<string> sources)
    {
        var types = sources
            .SelectMany(Types)
            .ToList();

        var fixtures = new HashSet<string>(StringComparer.Ordinal);
        foreach (var type in types)
        {
            if (!IsTestClass(type) && !IsCollectionDefinition(type) && BuildsPostgresContainer(type, includeLiterals: true))
                fixtures.Add(type.Identifier.Text);
        }

        // Bao đóng qua constructor: một kiểu xUnit dùng làm fixture (có mặt trong IClassFixture<T>/ICollectionFixture<T> ở đâu đó),
        // không phải lớp test, nhận một fixture làm tham số constructor — xUnit cho phép — thì giữ container sống hộ.
        // Điều kiện "được khai làm fixture" để một lớp test không có [Fact] (lớp cơ sở trừu tượng) không bị nuốt thành fixture.
        var declaredAsFixture = types
            .Where(t => t.BaseList is not null)
            .SelectMany(t => t.BaseList!.Types)
            .Select(b => b.Type)
            .OfType<GenericNameSyntax>()
            .Where(g => g.Identifier.Text is "IClassFixture" or "ICollectionFixture")
            .SelectMany(g => g.TypeArgumentList.Arguments)
            .SelectMany(a => a.DescendantNodesAndSelf().OfType<SimpleNameSyntax>())
            .Select(n => n.Identifier.Text)
            .ToHashSet(StringComparer.Ordinal);

        bool grew;
        do
        {
            grew = false;
            foreach (var type in types)
            {
                if (IsTestClass(type) || IsCollectionDefinition(type) || fixtures.Contains(type.Identifier.Text)
                    || !declaredAsFixture.Contains(type.Identifier.Text))
                    continue;

                if (ConstructorParameterTypes(type).Any(p => Mentions(p, fixtures)))
                    grew |= fixtures.Add(type.Identifier.Text);
            }
        }
        while (grew);

        var collectionNames = new HashSet<string>(StringComparer.Ordinal);
        var collectionTypeNames = new HashSet<string>(StringComparer.Ordinal);
        foreach (var type in types.Where(IsCollectionDefinition))
        {
            var holdsFixture = type.BaseList?.Types.Any(b =>
                b.Type is GenericNameSyntax { Identifier.Text: "ICollectionFixture" } generic
                && generic.TypeArgumentList.Arguments.Any(a => Mentions(a, fixtures))) == true;
            if (!holdsFixture)
                continue;

            collectionTypeNames.Add(type.Identifier.Text);
            if (FirstConstStringLiteral(type) is { } name)
                collectionNames.Add(name);
        }

        var factories = new Dictionary<string, IReadOnlySet<string>>(StringComparer.Ordinal);
        foreach (var fixture in fixtures)
        {
            var self = new HashSet<string>(StringComparer.Ordinal) { fixture };
            var methods = types
                .Where(t => string.Equals(t.Identifier.Text, fixture, StringComparison.Ordinal))
                .SelectMany(t => t.Members.OfType<MethodDeclarationSyntax>())
                .Where(m => m.Modifiers.Any(x => x.IsKind(SyntaxKind.StaticKeyword)) && Mentions(m.ReturnType, self))
                .Select(m => m.Identifier.Text)
                .ToHashSet(StringComparer.Ordinal);
            if (methods.Count > 0)
                factories[fixture] = methods;
        }

        return new DockerFixtureMarkers(collectionNames, collectionTypeNames, fixtures, factories);
    }

    // Tập ĐẦU VÀO của phép dò: mọi kiểu có dùng fixture, bất kể đã mang Trait hay chưa. Test T6 dùng
    // hàm này để khẳng định tập duyệt khác rỗng.
    public static IReadOnlyList<string> ScanCandidates(string source, string filePath, DockerFixtureMarkers markers)
        => Types(source)
            .Select(t => (Type: t, Reason: FindUse(t, markers)))
            .Where(x => x.Reason is not null)
            .Select(x => $"{filePath}: {x.Type.Identifier.Text}")
            .ToList();

    public static IReadOnlyList<string> Scan(string source, string filePath, DockerFixtureMarkers markers)
        => Types(source)
            .Select(t => (Type: t, Reason: FindUse(t, markers)))
            .Where(x => x.Reason is not null && !HasRequiresDockerTrait(x.Type))
            .Select(x => $"{filePath}: {x.Type.Identifier.Text} dùng fixture PostgreSQL ({x.Reason}) nhưng thiếu "
                       + $"[Trait(\"{TraitCategoryKey}\", \"{RequiresDockerCategory}\")]")
            .ToList();

    private static IEnumerable<TypeDeclarationSyntax> Types(string source)
        => CSharpSyntaxTree.ParseText(source).GetCompilationUnitRoot()
            .DescendantNodes().OfType<TypeDeclarationSyntax>();

    // Nút thuộc CHÍNH kiểu này, không tính kiểu lồng bên trong: kiểu lồng được xét như một kiểu riêng,
    // nên một fixture lồng không kéo lớp test bao ngoài thành "dựng container".
    private static IEnumerable<SyntaxNode> OwnNodes(TypeDeclarationSyntax type)
        => type.DescendantNodes(node => ReferenceEquals(node, type) || node is not BaseTypeDeclarationSyntax);

    private static bool IsCollectionDefinition(TypeDeclarationSyntax type)
        => Attributes(type).Any(a => NameOf(a) is "CollectionDefinition" or "CollectionDefinitionAttribute");

    private static bool IsTestClass(TypeDeclarationSyntax type)
        => type.Members.OfType<MethodDeclarationSyntax>()
            .Any(m => m.AttributeLists.SelectMany(l => l.Attributes)
                .Any(a => NameOf(a) is "Fact" or "FactAttribute" or "Theory" or "TheoryAttribute"));

    // includeLiterals: có tính chuỗi ảnh Docker và chuỗi kết nối hay không. Chỉ tính khi tìm FIXTURE (kiểu không phải lớp test):
    // một lớp TEST mang chuỗi `Host=localhost` hay `postgres:18` làm dữ liệu thử (CoreConnectionOptionsTests, chính file test
    // của cổng này) chưa dựng container nào — với lớp test chỉ định danh PostgreSqlBuilder/PostgreSqlContainer mới là bằng chứng.
    private static bool BuildsPostgresContainer(TypeDeclarationSyntax type, bool includeLiterals)
    {
        foreach (var node in OwnNodes(type))
        {
            if (node is SimpleNameSyntax name && ContainerBuilderNames.Contains(name.Identifier.Text))
                return true;

            if (includeLiterals && node is LiteralExpressionSyntax literal && literal.IsKind(SyntaxKind.StringLiteralExpression))
            {
                var value = literal.Token.ValueText;
                if (PostgresImageLiteral.IsMatch(value))
                    return true;
                if (ConnectionStringLiteral.IsMatch(value) && !UnreachablePort.IsMatch(value))
                    return true;
            }
        }

        return false;
    }

    private static IEnumerable<TypeSyntax> ConstructorParameterTypes(TypeDeclarationSyntax type)
    {
        if (type.ParameterList is { } primary)
        {
            foreach (var parameter in primary.Parameters)
            {
                if (parameter.Type is { } t)
                    yield return t;
            }
        }

        foreach (var constructor in type.Members.OfType<ConstructorDeclarationSyntax>())
        {
            foreach (var parameter in constructor.ParameterList.Parameters)
            {
                if (parameter.Type is { } t)
                    yield return t;
            }
        }
    }

    // Lý do kiểu này được tính là "dùng fixture PostgreSQL", hoặc null nếu không dùng.
    private static string? FindUse(TypeDeclarationSyntax type, DockerFixtureMarkers markers)
    {
        // Chính kiểu fixture, và nơi KHAI collection, không phải lớp test — chúng không dựng/dùng container nào để mà phải mang Trait.
        if (markers.FixtureTypeNames.Contains(type.Identifier.Text) || IsCollectionDefinition(type))
            return null;

        if (CollectionRoute(type, markers) is { } collection)
            return collection;

        if (ConstructorParameterTypes(type).FirstOrDefault(p => Mentions(p, markers.FixtureTypeNames)) is { } parameter)
            return $"tham số constructor {parameter}";

        // IClassFixture<fixture> — KHÔNG tính ICollectionFixture<>, vì đó là khai báo collection, không phải một lớp test.
        if (type.BaseList?.Types.FirstOrDefault(b =>
                b.Type is GenericNameSyntax { Identifier.Text: "IClassFixture" } generic
                && generic.TypeArgumentList.Arguments.Any(a => Mentions(a, markers.FixtureTypeNames))) is { } classFixture)
            return classFixture.Type.ToString();

        if (IsTestClass(type) && BuildsPostgresContainer(type, includeLiterals: false))
            return "tự dựng container PostgreSQL trong thân lớp";

        return FactoryOrFieldRoute(type, markers);
    }

    private static string? CollectionRoute(TypeDeclarationSyntax type, DockerFixtureMarkers markers)
    {
        foreach (var attribute in Attributes(type))
        {
            if (NameOf(attribute) is not ("Collection" or "CollectionAttribute"))
                continue;

            var argument = attribute.ArgumentList?.Arguments.FirstOrDefault()?.Expression;

            if (argument is LiteralExpressionSyntax literal
                && literal.IsKind(SyntaxKind.StringLiteralExpression)
                && markers.CollectionNames.Contains(literal.Token.ValueText))
                return $"[Collection(\"{literal.Token.ValueText}\")]";

            if (argument is not null && argument is not LiteralExpressionSyntax && Mentions(argument, markers.CollectionTypeNames))
                return $"[Collection({argument})]";
        }

        return null;
    }

    // Đường không qua constructor hay IClassFixture: `Fixture.Factory(...)`, `new Fixture(...)`, trường/biến có kiểu fixture.
    private static string? FactoryOrFieldRoute(TypeDeclarationSyntax type, DockerFixtureMarkers markers)
    {
        foreach (var node in OwnNodes(type))
        {
            switch (node)
            {
                case InvocationExpressionSyntax
                {
                    Expression: MemberAccessExpressionSyntax { Expression: SimpleNameSyntax target } access
                } when markers.FactoryMethods.TryGetValue(target.Identifier.Text, out var factories)
                    && factories.Contains(access.Name.Identifier.Text):
                    return $"{target.Identifier.Text}.{access.Name.Identifier.Text}(…)";

                case ObjectCreationExpressionSyntax creation when Mentions(creation.Type, markers.FixtureTypeNames):
                    return $"new {creation.Type}(…)";

                case VariableDeclarationSyntax declaration when Mentions(declaration.Type, markers.FixtureTypeNames):
                    return $"biến kiểu {declaration.Type}";
            }
        }

        return null;
    }

    // So tên theo từng định danh, không theo chuỗi con: `PostgresFixture?`, `Support.PostgresFixture`,
    // `IClassFixture<PostgresFixture>` đều nhận ra; `MyPostgresFixtureHelper` thì không.
    private static bool Mentions(SyntaxNode? node, IReadOnlySet<string> names)
        => node is not null
           && node.DescendantNodesAndSelf().OfType<SimpleNameSyntax>().Any(n => names.Contains(n.Identifier.Text));

    private static string? FirstConstStringLiteral(TypeDeclarationSyntax type)
    {
        foreach (var field in type.Members.OfType<FieldDeclarationSyntax>())
        {
            if (!field.Modifiers.Any(m => m.IsKind(SyntaxKind.ConstKeyword)))
                continue;

            foreach (var declarator in field.Declaration.Variables)
            {
                if (declarator.Initializer?.Value is LiteralExpressionSyntax literal
                    && literal.IsKind(SyntaxKind.StringLiteralExpression))
                    return literal.Token.ValueText;
            }
        }

        return null;
    }

    private static bool HasRequiresDockerTrait(TypeDeclarationSyntax type)
    {
        foreach (var attribute in Attributes(type))
        {
            if (NameOf(attribute) is not ("Trait" or "TraitAttribute"))
                continue;

            var arguments = attribute.ArgumentList?.Arguments;

            if (arguments is not { Count: 2 })
                continue;

            if (LiteralValue(arguments.Value[0]) == TraitCategoryKey
                && LiteralValue(arguments.Value[1]) == RequiresDockerCategory)
                return true;
        }

        return false;
    }

    private static string? LiteralValue(AttributeArgumentSyntax argument)
        => argument.Expression is LiteralExpressionSyntax literal
           && literal.IsKind(SyntaxKind.StringLiteralExpression)
            ? literal.Token.ValueText
            : null;

    private static IEnumerable<AttributeSyntax> Attributes(TypeDeclarationSyntax type)
        => type.AttributeLists.SelectMany(list => list.Attributes);

    private static string NameOf(AttributeSyntax attribute) => attribute.Name switch
    {
        QualifiedNameSyntax qualified => qualified.Right.Identifier.Text,
        SimpleNameSyntax simple => simple.Identifier.Text,
        _ => attribute.Name.ToString(),
    };
}
