using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Lệnh của ĐƯỜNG NHẬP giáo viên từ tệp (GV-US-03) — chỉ việc nền nhập tệp gửi nó (TeacherImportDefinition), không có endpoint HTTP. Cột tệp là các
// trường của form Thêm, riêng Môn dạy là CHỮ: tên môn ngăn bằng dấu phẩy (GV-BR-07) chứ không phải mã môn như CreateTeacherCommand.SubjectIds. Đổi tên
// sang mã môn, và ba lỗi có nêu TÊN môn (không có, trùng tên, ghi lặp — GV-TB-01…03), là việc của handler: một lệnh tạo đơn lẻ thì cột tra cứu của khung
// nhập chỉ báo được một lỗi cố định, không mang tên môn của dòng. Mọi luật còn lại là luật của form Thêm (CH-BR-11).
public sealed record ImportTeacherCommand(
    string FullName,
    string? Phone,
    string? SubjectNames,
    string? Note) : ICommand<CreatedIdDto>;
