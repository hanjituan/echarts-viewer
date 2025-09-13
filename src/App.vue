<template>
  <div id="app">
    <EchartViewer />
  </div>
</template>

<script setup lang="ts">
import EchartViewer from "./echarts/intelligent-demo.vue";
</script>

<style>
html,
body,
#app {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  overflow: hidden;
  width: 100%;
  height: 100%;
}
</style>
