using CoreAndSkill.Core.Web.Http;

namespace CoreAndSkill.Modules.TrungTam.Endpoints;

// Tiền tố route của module — dựng từ ApiRoutes.V1, không gõ tay (luật A16). Controller ghép tài nguyên:
// [Route(TrungTamRoutes.V1 + "/students")]. ADR-0167 quyết định 6.
public static class TrungTamRoutes
{
    public const string V1 = ApiRoutes.V1 + "/trung-tam";
}
