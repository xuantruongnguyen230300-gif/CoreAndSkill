using CoreAndSkill.Core.Web.Http;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints;

// Tiền tố route của module — dựng từ ApiRoutes.V1, không gõ tay (luật A16). Controller ghép tài nguyên:
// [Route(NongNghiepRoutes.V1 + "/<tài nguyên>")]. ADR-0176 quyết định 2.1 (cùng khuôn ADR-0167 quyết định 6).
public static class NongNghiepRoutes
{
    public const string V1 = ApiRoutes.V1 + "/nong-nghiep";
}
