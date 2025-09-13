// ECharts 智能配置管理 Composable
import { ref, computed } from "vue";
import { setValueByPath } from "../configs/intelligentConfigs";

// 深拷贝函数
function cloneDeep(obj: any): any {
  if (obj === null || typeof obj !== "object") return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map((item) => cloneDeep(item));
  if (typeof obj === "object") {
    const cloned: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = cloneDeep(obj[key]);
      }
    }
    return cloned;
  }
}

export function useIntelligentConfig(initialOption: any) {
  // 当前图表配置
  const chartOption = ref(cloneDeep(initialOption));

  // 当前选中的区域信息
  const selectedRegion = ref<{
    type: string;
    axisIndex?: number;
  } | null>(null);

  // 更新配置的方法
  function updateConfig(path: string, value: any, axisIndex?: number) {
    const newOption = cloneDeep(chartOption.value);

    try {
      if (selectedRegion.value?.type === "title") {
        // 标题配置
        if (!newOption.title) newOption.title = {};
        setValueByPath(newOption.title, path, value);
      } else if (selectedRegion.value?.type === "legend") {
        // 图例配置
        if (!newOption.legend) newOption.legend = {};
        setValueByPath(newOption.legend, path, value);
      } else if (selectedRegion.value?.type === "xAxis") {
        // X轴配置
        if (!newOption.xAxis) newOption.xAxis = [{}];
        if (!Array.isArray(newOption.xAxis))
          newOption.xAxis = [newOption.xAxis];

        const index = axisIndex ?? 0;
        if (!newOption.xAxis[index]) newOption.xAxis[index] = {};
        setValueByPath(newOption.xAxis[index], path, value);
      } else if (selectedRegion.value?.type === "yAxis") {
        // Y轴配置
        if (!newOption.yAxis) newOption.yAxis = [{}];
        if (!Array.isArray(newOption.yAxis))
          newOption.yAxis = [newOption.yAxis];

        const index = axisIndex ?? 0;
        if (!newOption.yAxis[index]) newOption.yAxis[index] = {};
        setValueByPath(newOption.yAxis[index], path, value);
      }

      chartOption.value = newOption;
    } catch (error) {
      console.error("配置更新失败:", error);
    }
  }

  // 设置选中区域
  function setSelectedRegion(type: string, axisIndex?: number) {
    selectedRegion.value = { type, axisIndex };
  }

  // 清除选中区域
  function clearSelectedRegion() {
    selectedRegion.value = null;
  }

  // 重置配置
  function resetConfig() {
    chartOption.value = cloneDeep(initialOption);
    selectedRegion.value = null;
  }

  // 获取当前配置的JSON字符串
  const configJSON = computed(() => {
    return JSON.stringify(chartOption.value, null, 2);
  });

  // 获取当前配置的Vue组件代码
  const vueCode = computed(() => {
    return generateVueCode(chartOption.value);
  });

  // 生成Vue组件代码
  function generateVueCode(option: any): string {
    const optionStr = JSON.stringify(option, null, 2);

    return `<template>
                <div class="chart-container">
                    <XmEcharts 
                    :option="chartOption" 
                    :width="'100%'" 
                    :height="'400px'"
                    @click="handleChartClick"
                    />
                </div>
                </template>

                <script setup>
                    import { ref } from 'vue'
                    import { XmEcharts } from 'vue3-xm'

                    const chartOption = ref(${optionStr})

                    function handleChartClick(params) {
                        console.log('图表点击事件:', params)
                    }
                </script>

                <style scoped>
                    .chart-container {
                        width: 100%;
                        height: 400px;
                        border: 1px solid #e1e8ed;
                        border-radius: 4px;
                    }
                </style>`;
  }

  return {
    chartOption,
    selectedRegion,
    configJSON,
    vueCode,
    updateConfig,
    setSelectedRegion,
    clearSelectedRegion,
    resetConfig,
  };
}

// 防抖函数
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: number | null = null;

  return function (...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
