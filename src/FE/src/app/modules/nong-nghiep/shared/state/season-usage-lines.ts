/**
 * Dòng "nơi dùng" của hộp *đang được dùng* khi một quy trình hay quy định bị mùa vụ dùng (card `production-processes.md` §IN_USE,
 * `disease-regulations.md`): `SeasonNames` là tối đa năm tên mùa vụ cách nhau bằng dấu phẩy, `SeasonCount` là tổng số. Mỗi mùa vụ
 * một dòng, rồi "Còn n mùa vụ khác" khi tổng lớn hơn số tên đã nêu. Một chỗ cho cả hai màn (quy trình, quy định).
 */
export function seasonUsageLines(
  params: Readonly<Record<string, string>> | null | undefined,
  line: (name: string) => string,
  more: (count: number) => string,
): readonly string[] {
  const names = (params?.['SeasonNames'] ?? '')
    .split(',')
    .map((n) => n.trim())
    .filter((n) => n !== '');
  const lines = names.map(line);
  const rest = Number(params?.['SeasonCount'] ?? 0) - names.length;
  if (rest > 0) lines.push(more(rest));
  return lines;
}
