using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// Catalog lỗi của handler/validator môn học — card docs/contracts/du-an/subjects.md. Khuôn TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO>.
public static class SubjectErrors
{
    public static readonly Error NotFound = new(
        "TRUNGTAM.SUBJECT.NOT_FOUND", "Không tìm thấy môn học.", ErrorType.NotFound);

    // MH-BR-03 / CH-TB-06. messageParams: Name, ClassCount (số lớp đang dùng môn), TeacherCount (số giáo viên có môn trong danh
    // sách môn dạy). Số 0 vẫn có mặt — FE bỏ dòng có số 0 (docs/Design/Screens/40-trung-tam-danh-muc-goc.md K4).
    public static readonly Error InUse = new(
        "TRUNGTAM.SUBJECT.IN_USE",
        "Môn học {Name} đang được dùng ({ClassCount} lớp, {TeacherCount} giáo viên) nên không xoá được.",
        ErrorType.BusinessRule);
}
