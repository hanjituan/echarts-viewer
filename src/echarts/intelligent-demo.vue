<template>
  <div class="intelligent-editor-demo">
    <div class="demo-layout">
      <!-- 左侧配置面板 -->
      <div class="config-panel">
        <div class="panel-header">
          <h3>图表配置</h3>
          <div class="panel-actions">
            <button class="action-btn primary" @click="resetConfig">
              重置配置
            </button>
            <button class="action-btn" @click="randomizeData">随机数据</button>
            <button
              class="action-btn"
              @click="showCodeViewer = !showCodeViewer"
            >
              {{ showCodeViewer ? "隐藏代码" : "查看代码" }}
            </button>
          </div>
        </div>

        <div class="config-content">
          <!-- 配置面板 -->
          <div v-if="selectedRegion" class="expanded-config-panel">
            <IntelligentConfigPanel
              :region-type="selectedRegion.type"
              :axis-index="selectedRegion.axisIndex"
              :chart-option="chartOption"
              @close="clearSelectedRegion"
              @update-config="handleConfigUpdate"
            />
          </div>

          <!-- 代码查看器 -->
          <div v-if="showCodeViewer" class="code-section">
            <IntelligentCodeViewer
              :chart-option="chartOption"
              :vue-code="vueCode"
            />
          </div>

          <!-- 默认提示 -->
          <div
            v-if="!selectedRegion && !showCodeViewer"
            class="config-placeholder"
          >
            <div class="placeholder-content">
              <div class="placeholder-icon">⚙️</div>
              <h3>智能配置面板</h3>
              <p>悬浮在图表上查看区域配置</p>
              <ul class="feature-list">
                <li>• 悬浮标题区域查看标题配置</li>
                <li>• 悬浮图例区域查看图例配置</li>
                <li>• 悬浮坐标轴查看轴配置</li>
                <li>• 点击区域展开详细配置</li>
              </ul>
              <div class="tip">💡 尝试在右侧图表上移动鼠标</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧图表区域 -->
      <div class="chart-container">
        <div
          class="chart-wrapper"
          @mousemove="handleMouseMove"
          @mouseleave="handleMouseLeave"
          @click="handleChartClick"
        >
          <XmEcharts
            ref="chartRef"
            :option="chartOption"
            :width="'100%'"
            :height="'500px'"
          />

          <!-- 悬浮高亮覆盖层 -->
          <div
            v-if="highlightRegion"
            class="highlight-overlay"
            :style="highlightRegion.style"
            :class="`highlight-${highlightRegion.type}`"
          ></div>

          <!-- 悬浮配置提示 -->
          <div
            v-if="hoverTooltip"
            class="hover-config-tooltip"
            :style="hoverTooltip.style"
          >
            <div class="tooltip-header">
              <div class="tooltip-icon">{{ hoverTooltip.icon }}</div>
              <div class="tooltip-title">{{ hoverTooltip.title }}</div>
            </div>
            <div class="tooltip-content">
              <div class="config-preview">
                <div
                  v-for="config in hoverTooltip.configs"
                  :key="config.key"
                  class="config-item"
                >
                  <span class="config-key">{{ config.key }}</span>
                  <span class="config-value">{{ config.value }}</span>
                </div>
              </div>
              <div class="tooltip-footer">点击展开详细配置面板</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, type CSSProperties } from "vue";
import { XmEcharts } from "vue3-xm";
import IntelligentConfigPanel from "./components/IntelligentConfigPanel.vue";
import IntelligentCodeViewer from "./components/IntelligentCodeViewer.vue";
import { useIntelligentConfig } from "./composables/useIntelligentConfig";

// 初始图表配置
const initialOption = {
  title: {
    text: "ECharts 智能配置演示",
    subtext: "悬浮查看各区域配置",
    left: "center",
    textStyle: {
      color: "#333",
      fontSize: 20,
      fontWeight: "bold",
    },
    subtextStyle: {
      color: "#666",
      fontSize: 14,
    },
  },
  legend: {
    orient: "horizontal",
    left: "center",
    top: "bottom",
    textStyle: {
      color: "#333",
    },
  },
  xAxis: {
    type: "category",
    data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    axisLine: {
      lineStyle: {
        color: "#333",
      },
    },
    axisLabel: {
      color: "#666",
    },
  },
  yAxis: {
    type: "value",
    axisLine: {
      lineStyle: {
        color: "#333",
      },
    },
    axisLabel: {
      color: "#666",
    },
    splitLine: {
      lineStyle: {
        color: "#e0e0e0",
      },
    },
  },
  series: [
    {
      name: "销量",
      type: "bar",
      data: [120, 200, 150, 80, 70, 110, 130],
      itemStyle: {
        color: "#409EFF",
      },
    },
    {
      name: "利润",
      type: "line",
      data: [20, 30, 25, 15, 12, 18, 22],
      lineStyle: {
        color: "#67C23A",
      },
      itemStyle: {
        color: "#67C23A",
      },
    },
  ],
};

// 使用智能配置管理
const {
  chartOption,
  selectedRegion,
  vueCode,
  updateConfig,
  setSelectedRegion,
  clearSelectedRegion,
  resetConfig: originalResetConfig,
} = useIntelligentConfig(initialOption);

// 组件引用和状态
const chartRef = ref<any>(null);
const showCodeViewer = ref(false);

// 悬浮相关状态
const highlightRegion = ref<{
  type: string;
  style: CSSProperties;
} | null>(null);

const hoverTooltip = ref<{
  title: string;
  icon: string;
  configs: { key: string; value: string }[];
  style: CSSProperties;
} | null>(null);

// 区域检测配置
interface RegionConfig {
  selector: string;
  title: string;
  icon: string;
  getConfigs: (option: any) => { key: string; value: string }[];
}

const regionConfigs: Record<string, RegionConfig> = {
  title: {
    selector: ".echarts-title",
    title: "标题配置",
    icon: "📊",
    getConfigs: (option) => [
      { key: "text", value: option.title?.text || "未设置" },
      {
        key: "fontSize",
        value: `${option.title?.textStyle?.fontSize || 18}px`,
      },
      { key: "color", value: option.title?.textStyle?.color || "#333" },
      { key: "position", value: option.title?.left || "center" },
    ],
  },
  legend: {
    selector: ".echarts-legend",
    title: "图例配置",
    icon: "🏷️",
    getConfigs: (option) => [
      { key: "orient", value: option.legend?.orient || "horizontal" },
      {
        key: "position",
        value: `${option.legend?.left || "center"}-${
          option.legend?.top || "bottom"
        }`,
      },
      { key: "textColor", value: option.legend?.textStyle?.color || "#333" },
    ],
  },
  xAxis: {
    selector: ".echarts-xaxis",
    title: "X轴配置",
    icon: "📐",
    getConfigs: (option) => [
      { key: "type", value: option.xAxis?.type || "category" },
      { key: "labelColor", value: option.xAxis?.axisLabel?.color || "#666" },
      {
        key: "lineColor",
        value: option.xAxis?.axisLine?.lineStyle?.color || "#333",
      },
    ],
  },
  yAxis: {
    selector: ".echarts-yaxis",
    title: "Y轴配置",
    icon: "📏",
    getConfigs: (option) => [
      { key: "type", value: option.yAxis?.type || "value" },
      { key: "labelColor", value: option.yAxis?.axisLabel?.color || "#666" },
      {
        key: "lineColor",
        value: option.yAxis?.axisLine?.lineStyle?.color || "#333",
      },
      {
        key: "splitLineColor",
        value: option.yAxis?.splitLine?.lineStyle?.color || "#e0e0e0",
      },
    ],
  },
  plotArea: {
    selector: ".echarts-plot",
    title: "绘图区域",
    icon: "📈",
    getConfigs: (option) => [
      { key: "series", value: `${option.series?.length || 0} 个系列` },
      { key: "animation", value: option.animation !== false ? "开启" : "关闭" },
      { key: "background", value: option.backgroundColor || "透明" },
      { key: "grid", value: "标准网格布局" },
    ],
  },
};

// 检测鼠标悬浮的区域 - 基于ECharts标准布局
function detectHoverRegion(event: MouseEvent): string | null {
  const chartContainer = chartRef.value?.$el;
  if (!chartContainer) return null;

  const rect = chartContainer.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // ECharts 标准布局参数 (基于默认grid配置)
  const titleHeight = 60; // 标题区域高度
  const legendHeight = 40; // 图例区域高度
  const gridLeft = rect.width * 0.1; // grid默认left: '10%'
  const gridRight = rect.width * 0.9; // grid默认right: '10%'
  const gridTop = titleHeight + 20; // grid默认top: '60px' + 标题后间距
  const gridBottom = rect.height - legendHeight - 20; // grid默认bottom: '60px'

  // 标题区域检测 (顶部中心)
  if (y >= 10 && y <= titleHeight && x >= gridLeft && x <= gridRight) {
    return "title";
  }

  // 图例区域检测 (底部中心)
  if (
    y >= gridBottom + 10 &&
    y <= rect.height - 10 &&
    x >= gridLeft &&
    x <= gridRight
  ) {
    return "legend";
  }

  // Y轴区域检测 (Grid左侧边缘)
  if (x >= 10 && x <= gridLeft + 10 && y >= gridTop && y <= gridBottom) {
    return "yAxis";
  }

  // X轴区域检测 (Grid底部边缘)
  if (
    y >= gridBottom - 10 &&
    y <= gridBottom + 30 &&
    x >= gridLeft &&
    x <= gridRight
  ) {
    return "xAxis";
  }

  // 绘图区域检测 (Grid内部区域)
  if (
    x >= gridLeft + 10 &&
    x <= gridRight - 10 &&
    y >= gridTop &&
    y <= gridBottom - 10
  ) {
    return "plotArea";
  }

  return null;
}

// 创建高亮区域样式 - 基于ECharts标准布局
function createHighlightStyle(
  regionType: string,
  event: MouseEvent
): CSSProperties {
  const chartContainer = chartRef.value?.$el;
  if (!chartContainer) return {};

  const rect = chartContainer.getBoundingClientRect();

  // ECharts 标准布局参数
  const titleHeight = 60;
  const legendHeight = 40;
  const gridLeft = rect.width * 0.1;
  const gridRight = rect.width * 0.9;
  const gridTop = titleHeight + 20;
  const gridBottom = rect.height - legendHeight - 20;

  switch (regionType) {
    case "title":
      return {
        position: "absolute",
        top: "10px",
        left: `${gridLeft}px`,
        width: `${gridRight - gridLeft}px`,
        height: `${titleHeight}px`,
        pointerEvents: "none",
        zIndex: 10,
      };
    case "legend":
      return {
        position: "absolute",
        bottom: "10px",
        left: `${gridLeft}px`,
        width: `${gridRight - gridLeft}px`,
        height: `${legendHeight}px`,
        pointerEvents: "none",
        zIndex: 10,
      };
    case "xAxis":
      return {
        position: "absolute",
        top: `${gridBottom - 10}px`,
        left: `${gridLeft}px`,
        width: `${gridRight - gridLeft}px`,
        height: "40px",
        pointerEvents: "none",
        zIndex: 10,
      };
    case "yAxis":
      return {
        position: "absolute",
        top: `${gridTop}px`,
        left: "10px",
        width: `${gridLeft}px`,
        height: `${gridBottom - gridTop}px`,
        pointerEvents: "none",
        zIndex: 10,
      };
    case "plotArea":
      return {
        position: "absolute",
        top: `${gridTop}px`,
        left: `${gridLeft + 10}px`,
        width: `${gridRight - gridLeft - 20}px`,
        height: `${gridBottom - gridTop - 10}px`,
        pointerEvents: "none",
        zIndex: 10,
      };
    default:
      return {};
  }
}

// 创建悬浮提示样式
function createTooltipStyle(event: MouseEvent): CSSProperties {
  const chartContainer = chartRef.value?.$el;
  if (!chartContainer) return {};

  const rect = chartContainer.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // 计算提示框位置，避免超出边界
  let left = x + 20;
  let top = y - 10;

  // 如果右侧空间不够，显示在鼠标左侧
  if (left + 300 > rect.width) {
    left = x - 320;
  }

  // 如果上方空间不够，显示在鼠标下方
  if (top < 0) {
    top = y + 20;
  }

  // 如果下方空间不够，调整到合适位置
  if (top + 200 > rect.height) {
    top = rect.height - 220;
  }

  return {
    position: "absolute",
    left: `${Math.max(10, left)}px`,
    top: `${Math.max(10, top)}px`,
    zIndex: 20,
    pointerEvents: "none",
  };
}

// 处理鼠标移动
function handleMouseMove(event: MouseEvent) {
  const regionType = detectHoverRegion(event);

  if (regionType && regionConfigs[regionType]) {
    // 设置高亮区域
    highlightRegion.value = {
      type: regionType,
      style: createHighlightStyle(regionType, event),
    };

    // 设置悬浮提示
    const config = regionConfigs[regionType];
    hoverTooltip.value = {
      title: config.title,
      icon: config.icon,
      configs: config.getConfigs(chartOption.value),
      style: createTooltipStyle(event),
    };
  } else {
    // 清除高亮和提示
    highlightRegion.value = null;
    hoverTooltip.value = null;
  }
}

// 处理鼠标离开
function handleMouseLeave() {
  highlightRegion.value = null;
  hoverTooltip.value = null;
}

// 处理图表点击
function handleChartClick(event: MouseEvent) {
  const regionType = detectHoverRegion(event);

  if (regionType) {
    // 设置选中区域，展开配置面板
    setSelectedRegion(regionType, 0);
  } else {
    // 清除选中区域
    clearSelectedRegion();
  }
}

// 处理配置更新
function handleConfigUpdate(path: string, value: any, axisIndex?: number) {
  updateConfig(path, value, axisIndex);
}

// 重置配置
function resetConfig() {
  originalResetConfig();
}

// 随机化数据
function randomizeData() {
  const newData1 = Array.from(
    { length: 7 },
    () => Math.floor(Math.random() * 200) + 50
  );
  const newData2 = Array.from(
    { length: 7 },
    () => Math.floor(Math.random() * 40) + 10
  );

  const newOption = { ...chartOption.value };
  newOption.series[0].data = newData1;
  newOption.series[1].data = newData2;

  chartOption.value = newOption;
}

onMounted(() => {
  // 组件挂载完成后的初始化
  nextTick(() => {
    if (chartRef.value) {
      console.log("图表组件已挂载，悬浮检测已启用");
    }
  });
});
</script>

<style scoped>
.intelligent-editor-demo {
  background: #f5f5f5;
  height: 100vh;
  overflow: hidden auto;
  border: 1px solid red;
}

.demo-header {
  text-align: center;
  margin-bottom: 30px;
}

.demo-header h2 {
  margin: 0 0 10px;
  font-size: 28px;
  color: #333;
  font-weight: 600;
}

.demo-description {
  margin: 0;
  font-size: 16px;
  color: #666;
  line-height: 1.6;
  max-width: 800px;
  margin: 0 auto;
}

.demo-layout {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  height: calc(100vh - 40px);
  max-height: 800px;
}

.config-panel {
  flex: 0 0 350px;
  background: #f8f9fa;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel-header {
  background: #fff;
  border-bottom: 1px solid #e1e8ed;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.panel-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.config-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.config-placeholder {
  text-align: center;
  padding: 40px 20px;
}

.config-panel-container {
  flex: 0 0 320px;
  min-height: 600px;
}

.config-placeholder {
  background: #f8f9fa;
  border: 2px dashed #e1e8ed;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  height: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-content h3 {
  margin: 15px 0 10px;
  color: #333;
  font-size: 18px;
}

.placeholder-content p {
  margin: 0 0 20px;
  color: #666;
  font-size: 14px;
}

.placeholder-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0 0 20px;
  text-align: left;
}

.feature-list li {
  padding: 8px 0;
  color: #555;
  font-size: 14px;
  line-height: 1.4;
}

.tip {
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 4px;
  padding: 10px;
  font-size: 13px;
  color: #0050b3;
}

.chart-container {
  flex: 1;
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chart-wrapper {
  flex: 1;
  position: relative;
  background: white;
  overflow: hidden;
  min-height: 500px;
}

.hover-tooltip {
  position: absolute;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 12px;
  pointer-events: none;
  z-index: 1000;
}

.action-btn {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  color: #374151;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.action-btn.primary {
  background: #409eff;
  color: white;
  border-color: #409eff;
}

.action-btn.primary:hover {
  background: #337ecc;
  border-color: #337ecc;
}

.code-section {
  margin-top: 30px;
}

/* 悬浮高亮覆盖层样式 */
.highlight-overlay {
  border: 2px solid #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 4px;
  animation: pulse 2s infinite;
}

.highlight-title {
  background: rgba(64, 158, 255, 0.15);
  border-color: #409eff;
}

.highlight-legend {
  background: rgba(103, 194, 58, 0.15);
  border-color: #67c23a;
}

.highlight-xAxis {
  background: rgba(230, 162, 60, 0.15);
  border-color: #e6a23c;
}

.highlight-yAxis {
  background: rgba(245, 108, 108, 0.15);
  border-color: #f56c6c;
}

.highlight-plotArea {
  background: rgba(144, 147, 153, 0.1);
  border-color: #909399;
}

@keyframes pulse {
  0% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.6;
  }
}

/* 悬浮配置提示样式 */
.hover-config-tooltip {
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  min-width: 220px;
  max-width: 300px;
  font-size: 13px;
  overflow: hidden;
  animation: fadeInUp 0.2s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.tooltip-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e8ed;
}

.tooltip-icon {
  font-size: 16px;
  line-height: 1;
}

.tooltip-title {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.tooltip-content {
  padding: 0;
}

.config-preview {
  padding: 12px 16px;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  border-bottom: 1px solid #f0f0f0;
}

.config-item:last-child {
  border-bottom: none;
}

.config-key {
  color: #666;
  font-size: 12px;
  font-weight: 500;
}

.config-value {
  color: #333;
  font-size: 12px;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  background: #f5f5f5;
  padding: 1px 4px;
  border-radius: 2px;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tooltip-footer {
  padding: 8px 16px;
  background: #f0f7ff;
  color: #409eff;
  font-size: 11px;
  text-align: center;
  border-top: 1px solid #e1e8ed;
}

/* 展开的配置面板样式 */
.expanded-config-panel {
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  background: white;
  overflow: hidden;
  animation: slideDown 0.3s ease-out;
  margin-bottom: 20px;
}

.code-section {
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  background: white;
  overflow: hidden;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
    max-height: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    max-height: 600px;
  }
}
</style>
