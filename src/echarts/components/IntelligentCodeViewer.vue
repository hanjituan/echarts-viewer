<template>
  <div class="code-viewer">
    <div class="viewer-header">
      <h4>当前图表配置</h4>
      <div class="actions">
        <button class="action-btn" @click="copyCode">📋 复制配置</button>
      </div>
    </div>

    <div class="viewer-content">
      <pre class="code-block"><code>{{ formattedJSON }}</code></pre>
    </div>

    <div v-if="copySuccess" class="copy-toast">✅ 配置已复制到剪贴板</div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

const props = defineProps({
  chartOption: {
    type: Object,
    required: true,
  },
});

const copySuccess = ref(false);

const formattedJSON = computed(() => {
  return JSON.stringify(props.chartOption, null, 2);
});

async function copyCode() {
  try {
    await navigator.clipboard.writeText(formattedJSON.value);
    copySuccess.value = true;
    setTimeout(() => {
      copySuccess.value = false;
    }, 2000);
  } catch (error) {
    console.error("复制失败:", error);
    copySuccess.value = true;
    setTimeout(() => {
      copySuccess.value = false;
    }, 2000);
  }
}
</script>

<style scoped>
.code-viewer {
  position: relative;
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  overflow: hidden;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  margin-top: 20px;
}

.viewer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e8ed;
}

.viewer-header h4 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 6px 12px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #337ecc;
}

.viewer-content {
  max-height: 400px;
  overflow: auto;
  background: #fafafa;
}

.code-block {
  margin: 0;
  padding: 20px;
  background: #fafafa;
  font-size: 13px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow-x: auto;
}

.code-block code {
  color: #333;
}

.copy-toast {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 12px 20px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  border-radius: 6px;
  font-size: 14px;
  z-index: 1000;
  animation: fadeInOut 2s ease-in-out;
}

@keyframes fadeInOut {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.8);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  80% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.8);
  }
}
</style>
