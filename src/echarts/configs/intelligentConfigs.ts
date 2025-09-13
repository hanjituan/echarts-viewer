// ECharts 智能配置定义
export interface ConfigItem {
    key: string;
    label: string;
    type: "input" | "select" | "color" | "number" | "boolean" | "textarea";
    options?: Array<{ label: string; value: any }>;
    defaultValue?: any;
    description?: string;
    category?: string;
}

// 标题配置项
export const titleConfigs: ConfigItem[] = [
    {
        key: "text",
        label: "标题文本",
        type: "input",
        defaultValue: "",
        category: "基础设置",
    },
    {
        key: "subtext",
        label: "副标题文本",
        type: "input",
        defaultValue: "",
        category: "基础设置",
    },
    {
        key: "left",
        label: "左边距",
        type: "select",
        options: [
            { label: "左对齐", value: "left" },
            { label: "居中", value: "center" },
            { label: "右对齐", value: "right" },
            { label: "自定义", value: "auto" },
        ],
        defaultValue: "auto",
        category: "位置设置",
    },
    {
        key: "top",
        label: "上边距",
        type: "select",
        options: [
            { label: "顶部", value: "top" },
            { label: "中间", value: "middle" },
            { label: "底部", value: "bottom" },
            { label: "自定义", value: "auto" },
        ],
        defaultValue: "auto",
        category: "位置设置",
    },
    {
        key: "textStyle.color",
        label: "标题颜色",
        type: "color",
        defaultValue: "#333",
        category: "样式设置",
    },
    {
        key: "textStyle.fontSize",
        label: "标题字号",
        type: "number",
        defaultValue: 18,
        category: "样式设置",
    },
    {
        key: "textStyle.fontWeight",
        label: "字体粗细",
        type: "select",
        options: [
            { label: "正常", value: "normal" },
            { label: "粗体", value: "bold" },
            { label: "更粗", value: "bolder" },
            { label: "更细", value: "lighter" },
        ],
        defaultValue: "bold",
        category: "样式设置",
    },
    {
        key: "subtextStyle.color",
        label: "副标题颜色",
        type: "color",
        defaultValue: "#666",
        category: "副标题样式",
    },
    {
        key: "subtextStyle.fontSize",
        label: "副标题字号",
        type: "number",
        defaultValue: 12,
        category: "副标题样式",
    },
];

// 图例配置项
export const legendConfigs: ConfigItem[] = [
    {
        key: "show",
        label: "显示图例",
        type: "boolean",
        defaultValue: true,
        category: "基础设置",
    },
    {
        key: "type",
        label: "图例类型",
        type: "select",
        options: [
            { label: "普通图例", value: "plain" },
            { label: "滚动图例", value: "scroll" },
        ],
        defaultValue: "plain",
        category: "基础设置",
    },
    {
        key: "orient",
        label: "图例朝向",
        type: "select",
        options: [
            { label: "水平", value: "horizontal" },
            { label: "垂直", value: "vertical" },
        ],
        defaultValue: "horizontal",
        category: "布局设置",
    },
    {
        key: "left",
        label: "左右位置",
        type: "select",
        options: [
            { label: "左对齐", value: "left" },
            { label: "居中", value: "center" },
            { label: "右对齐", value: "right" },
            { label: "自动", value: "auto" },
        ],
        defaultValue: "center",
        category: "布局设置",
    },
    {
        key: "top",
        label: "上下位置",
        type: "select",
        options: [
            { label: "顶部", value: "top" },
            { label: "中间", value: "middle" },
            { label: "底部", value: "bottom" },
            { label: "自动", value: "auto" },
        ],
        defaultValue: "auto",
        category: "布局设置",
    },
    {
        key: "itemWidth",
        label: "图例标记宽度",
        type: "number",
        defaultValue: 25,
        category: "样式设置",
    },
    {
        key: "itemHeight",
        label: "图例标记高度",
        type: "number",
        defaultValue: 14,
        category: "样式设置",
    },
    {
        key: "itemGap",
        label: "图例间隔",
        type: "number",
        defaultValue: 10,
        category: "样式设置",
    },
    {
        key: "textStyle.color",
        label: "文字颜色",
        type: "color",
        defaultValue: "#333",
        category: "文字样式",
    },
    {
        key: "textStyle.fontSize",
        label: "文字大小",
        type: "number",
        defaultValue: 12,
        category: "文字样式",
    },
];

// X轴配置项
export const xAxisConfigs: ConfigItem[] = [
    {
        key: "show",
        label: "显示X轴",
        type: "boolean",
        defaultValue: true,
        category: "基础设置",
    },
    {
        key: "type",
        label: "坐标轴类型",
        type: "select",
        options: [
            { label: "类目轴", value: "category" },
            { label: "数值轴", value: "value" },
            { label: "时间轴", value: "time" },
            { label: "对数轴", value: "log" },
        ],
        defaultValue: "category",
        category: "基础设置",
    },
    {
        key: "name",
        label: "坐标轴名称",
        type: "input",
        defaultValue: "",
        category: "基础设置",
    },
    {
        key: "position",
        label: "坐标轴位置",
        type: "select",
        options: [
            { label: "底部", value: "bottom" },
            { label: "顶部", value: "top" },
        ],
        defaultValue: "bottom",
        category: "位置设置",
    },
    {
        key: "axisLine.show",
        label: "显示轴线",
        type: "boolean",
        defaultValue: true,
        category: "轴线设置",
    },
    {
        key: "axisLine.lineStyle.color",
        label: "轴线颜色",
        type: "color",
        defaultValue: "#333",
        category: "轴线设置",
    },
    {
        key: "axisLine.lineStyle.width",
        label: "轴线宽度",
        type: "number",
        defaultValue: 1,
        category: "轴线设置",
    },
    {
        key: "axisTick.show",
        label: "显示刻度",
        type: "boolean",
        defaultValue: true,
        category: "刻度设置",
    },
    {
        key: "axisLabel.show",
        label: "显示标签",
        type: "boolean",
        defaultValue: true,
        category: "标签设置",
    },
    {
        key: "axisLabel.color",
        label: "标签颜色",
        type: "color",
        defaultValue: "#666",
        category: "标签设置",
    },
    {
        key: "axisLabel.fontSize",
        label: "标签字号",
        type: "number",
        defaultValue: 12,
        category: "标签设置",
    },
    {
        key: "axisLabel.rotate",
        label: "标签旋转角度",
        type: "number",
        defaultValue: 0,
        category: "标签设置",
    },
    {
        key: "splitLine.show",
        label: "显示分割线",
        type: "boolean",
        defaultValue: false,
        category: "分割线设置",
    },
    {
        key: "splitLine.lineStyle.color",
        label: "分割线颜色",
        type: "color",
        defaultValue: "#e0e0e0",
        category: "分割线设置",
    },
];

// Y轴配置项
export const yAxisConfigs: ConfigItem[] = [
    {
        key: "show",
        label: "显示Y轴",
        type: "boolean",
        defaultValue: true,
        category: "基础设置",
    },
    {
        key: "type",
        label: "坐标轴类型",
        type: "select",
        options: [
            { label: "数值轴", value: "value" },
            { label: "类目轴", value: "category" },
            { label: "时间轴", value: "time" },
            { label: "对数轴", value: "log" },
        ],
        defaultValue: "value",
        category: "基础设置",
    },
    {
        key: "name",
        label: "坐标轴名称",
        type: "input",
        defaultValue: "",
        category: "基础设置",
    },
    {
        key: "position",
        label: "坐标轴位置",
        type: "select",
        options: [
            { label: "左侧", value: "left" },
            { label: "右侧", value: "right" },
        ],
        defaultValue: "left",
        category: "位置设置",
    },
    {
        key: "axisLine.show",
        label: "显示轴线",
        type: "boolean",
        defaultValue: true,
        category: "轴线设置",
    },
    {
        key: "axisLine.lineStyle.color",
        label: "轴线颜色",
        type: "color",
        defaultValue: "#333",
        category: "轴线设置",
    },
    {
        key: "axisLine.lineStyle.width",
        label: "轴线宽度",
        type: "number",
        defaultValue: 1,
        category: "轴线设置",
    },
    {
        key: "axisTick.show",
        label: "显示刻度",
        type: "boolean",
        defaultValue: true,
        category: "刻度设置",
    },
    {
        key: "axisLabel.show",
        label: "显示标签",
        type: "boolean",
        defaultValue: true,
        category: "标签设置",
    },
    {
        key: "axisLabel.color",
        label: "标签颜色",
        type: "color",
        defaultValue: "#666",
        category: "标签设置",
    },
    {
        key: "axisLabel.fontSize",
        label: "标签字号",
        type: "number",
        defaultValue: 12,
        category: "标签设置",
    },
    {
        key: "splitLine.show",
        label: "显示分割线",
        type: "boolean",
        defaultValue: true,
        category: "分割线设置",
    },
    {
        key: "splitLine.lineStyle.color",
        label: "分割线颜色",
        type: "color",
        defaultValue: "#e0e0e0",
        category: "分割线设置",
    },
];

// 获取配置项
export function getConfigsByType(type: number, axisIndex?: number): ConfigItem[] {
    switch (type) {
        case 1: // TITLE
            return titleConfigs;
        case 2: // LEGEND
            return legendConfigs;
        case 3: // XAXIS
            return xAxisConfigs;
        case 4: // YAXIS
            return yAxisConfigs;
        default:
            return [];
    }
}

// 配置类型名称映射
export const configTypeNames = {
    1: "标题配置",
    2: "图例配置",
    3: "X轴配置",
    4: "Y轴配置",
};

// 根据路径设置对象值
export function setValueByPath(obj: any, path: string, value: any) {
    const keys = path.split(".");
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!(key in current) || typeof current[key] !== "object") {
            current[key] = {};
        }
        current = current[key];
    }

    current[keys[keys.length - 1]] = value;
}

// 根据路径获取对象值
export function getValueByPath(obj: any, path: string) {
    const keys = path.split(".");
    let current = obj;

    for (const key of keys) {
        if (current && typeof current === "object" && key in current) {
            current = current[key];
        } else {
            return undefined;
        }
    }

    return current;
}
