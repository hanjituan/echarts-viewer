<template>
  <div class="intelligent-config-panel">
    <div class="panel-header">
      <h3>{{ configTitle }}</h3>
      <button class="close-btn" @click="$emit('close')">✕</button>
    </div>

    <div class="panel-content">
      <div v-if="configs.length === 0" class="empty-state">
        点击图表的标题、图例或坐标轴来配置相应属性
      </div>

      <div v-else>
        <!-- 按分类分组显示配置项 -->
        <div
          v-for="(group, category) in groupedConfigs"
          :key="category"
          class="config-group"
        >
          <h4 class="group-title">{{ category }}</h4>

          <div class="config-items">
            <div v-for="config in group" :key="config.key" class="config-item">
              <label class="config-label">
                {{ config.label }}
                <span v-if="config.description" class="config-description">{{
                  config.description
                }}</span>
              </label>

              <!-- 输入框 -->
              <input
                v-if="config.type === 'input'"
                v-model="configValues[config.key]"
                @input="updateConfig(config.key, $event.target.value)"
                type="text"
                class="config-input"
                :placeholder="config.defaultValue"
              />

              <!-- 数字输入框 -->
              <input
                v-else-if="config.type === 'number'"
                v-model.number="configValues[config.key]"
                @input="updateConfig(config.key, Number($event.target.value))"
                type="number"
                class="config-input"
                :placeholder="config.defaultValue"
              />

              <!-- 颜色选择器 -->
              <div
                v-else-if="config.type === 'color'"
                class="color-input-wrapper"
              >
                <input
                  v-model="configValues[config.key]"
                  @input="updateConfig(config.key, $event.target.value)"
                  type="color"
                  class="config-color"
                />
                <input
                  v-model="configValues[config.key]"
                  @input="updateConfig(config.key, $event.target.value)"
                  type="text"
                  class="config-input color-text"
                  :placeholder="config.defaultValue"
                />
              </div>

              <!-- 下拉选择 -->
              <select
                v-else-if="config.type === 'select'"
                v-model="configValues[config.key]"
                @change="updateConfig(config.key, $event.target.value)"
                class="config-select"
              >
                <option
                  v-for="option in config.options"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>

              <!-- 布尔值开关 -->
              <label
                v-else-if="config.type === 'boolean'"
                class="config-switch"
              >
                <input
                  v-model="configValues[config.key]"
                  @change="updateConfig(config.key, $event.target.checked)"
                  type="checkbox"
                  class="config-checkbox"
                />
                <span class="switch-slider"></span>
              </label>

              <!-- 多行文本 -->
              <textarea
                v-else-if="config.type === 'textarea'"
                v-model="configValues[config.key]"
                @input="updateConfig(config.key, $event.target.value)"
                class="config-textarea"
                :placeholder="config.defaultValue"
                rows="3"
              ></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import {
  getConfigsByType,
  configTypeNames,
  getValueByPath,
  setValueByPath,
  type ConfigItem,
} from "../configs/intelligentConfigs";

interface Props {
  regionType: string;
  axisIndex?: number;
  chartOption: any;
}

interface Emits {
  (e: "close"): void;
  (e: "update-config", path: string, value: any, axisIndex?: number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 字符串类型到数字类型的映射
const typeMapping: Record<string, number> = {
  title: 1,
  legend: 2,
  xAxis: 3,
  yAxis: 4,
  plotArea: 5,
};

// 配置项列表
const configs = computed(() =>
  getConfigsByType(typeMapping[props.regionType] || 1, props.axisIndex)
);

// 配置标题
const configTitle = computed(() => {
  const regionTypeNum = typeMapping[props.regionType] || 1;
  const baseName =
    configTypeNames[regionTypeNum as keyof typeof configTypeNames] || "配置";
  if (
    (regionTypeNum === 3 || regionTypeNum === 4) &&
    props.axisIndex !== undefined
  ) {
    return `${baseName} (索引: ${props.axisIndex})`;
  }
  return baseName;
});

// 配置值存储
const configValues = reactive<Record<string, any>>({});

// 按分类分组配置项
const groupedConfigs = computed(() => {
  const groups: Record<string, ConfigItem[]> = {};

  configs.value.forEach((config) => {
    const category = config.category || "其他";
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(config);
  });

  return groups;
});

// 初始化配置值
function initConfigValues() {
  configValues.length = 0; // 清空对象
  Object.keys(configValues).forEach((key) => delete configValues[key]);

  configs.value.forEach((config) => {
    let currentValue: any;

    // 根据区域类型获取当前值
    if (props.regionType === "title") {
      // 标题
      currentValue = getValueByPath(props.chartOption.title, config.key);
    } else if (props.regionType === "legend") {
      // 图例
      currentValue = getValueByPath(props.chartOption.legend, config.key);
    } else if (props.regionType === "xAxis") {
      // X轴
      const xAxisList = props.chartOption.xAxis || [];
      const xAxis = xAxisList[props.axisIndex || 0] || {};
      currentValue = getValueByPath(xAxis, config.key);
    } else if (props.regionType === "yAxis") {
      // Y轴
      const yAxisList = props.chartOption.yAxis || [];
      const yAxis = yAxisList[props.axisIndex || 0] || {};
      currentValue = getValueByPath(yAxis, config.key);
    }

    configValues[config.key] =
      currentValue !== undefined ? currentValue : config.defaultValue;
  });
}

// 更新配置
function updateConfig(key: string, value: any) {
  configValues[key] = value;
  emit("update-config", key, value, props.axisIndex);
}

// 监听props变化，重新初始化配置值
watch(
  [() => props.regionType, () => props.axisIndex, () => props.chartOption],
  () => {
    initConfigValues();
  },
  { immediate: true }
);
</script>

<style scoped>
.intelligent-config-panel {
  width: 300px;
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  font-size: 14px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e8ed;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e9ecef;
  color: #333;
}

.panel-content {
  max-height: 500px;
  overflow-y: auto;
  padding: 0;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  color: #666;
  font-style: italic;
}

.config-group {
  border-bottom: 1px solid #f0f0f0;
}

.config-group:last-child {
  border-bottom: none;
}

.group-title {
  margin: 0;
  padding: 12px 20px 8px;
  font-size: 13px;
  font-weight: 600;
  color: #555;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.config-items {
  padding: 16px 20px;
}

.config-item {
  margin-bottom: 16px;
}

.config-item:last-child {
  margin-bottom: 0;
}

.config-label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #333;
  line-height: 1.4;
}

.config-description {
  display: block;
  font-size: 12px;
  font-weight: normal;
  color: #666;
  margin-top: 2px;
}

.config-input,
.config-select,
.config-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 13px;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.config-input:focus,
.config-select:focus,
.config-textarea:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.color-input-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.config-color {
  width: 40px;
  height: 32px;
  padding: 0;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

.color-text {
  flex: 1;
}

.config-switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  margin: 0;
}

.config-checkbox {
  opacity: 0;
  width: 0;
  height: 0;
}

.switch-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.3s;
  border-radius: 24px;
}

.switch-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.config-checkbox:checked + .switch-slider {
  background-color: #409eff;
}

.config-checkbox:checked + .switch-slider:before {
  transform: translateX(20px);
}

.config-textarea {
  resize: vertical;
  min-height: 60px;
}
</style>
