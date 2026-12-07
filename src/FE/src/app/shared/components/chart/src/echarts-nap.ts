import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { init, use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import type { ChartEngine } from './chart-engine';

// Apache ECharts 6.1.0 (Apache-2.0), zrender 6.1.0 (BSD-3-Clause) — giấy phép: src/FE/public/giay-phep/echarts.txt, echarts-NOTICE.txt,
// echarts-d3.txt, zrender.txt.
// Tệp nạp thư viện — chỉ đi qua `import()` động của `chart-engine.ts`, nên ECharts nằm ở chunk lười riêng, không ở
// bundle khởi động (D25, F88). Danh sách thành phần theo ADR-0174 quyết định 4: ba loại biểu đồ, lưới, chú thích nổi,
// bộ vẽ Canvas (ADR cho thêm `markArea`; mốc nhấn dựng bằng chuỗi cột nền nên chưa đăng ký). KHÔNG đăng ký chú giải,
// tiêu đề, `aria`, `markLine`, thu phóng, chọn vùng, hộp công cụ, SVG: thêm một thành phần là một lượt có spec cần nó,
// kèm đo lại chunk.
use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, CanvasRenderer]);

export const engine: ChartEngine = {
  create(element) {
    const chart = init(element, undefined, { renderer: 'canvas' });
    return {
      setOption: (option, replace) => chart.setOption(option, { notMerge: replace }),
      resize: () => chart.resize(),
      dispose: () => chart.dispose(),
    };
  },
};
