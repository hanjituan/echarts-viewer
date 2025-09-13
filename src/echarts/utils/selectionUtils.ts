// ECharts 区域框选工具
import * as echarts from "echarts";

// 公共常量
export const RECT_PLACEHOLDER = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    shape: {
        width: 0,
        height: 0,
        x: 0,
        y: 0,
        r: 0,
    },
};

// 唯一标识
export const GRAPH_UNIQUE = "my-graph-unique";
export const TITLE_UNIQUE = "my-title-unique";
export const LEGEND_UNIQUE = "my-legend-unique";
export const X_AXIS_UNIQUE = "my-xAxis-unique";
export const Y_AXIS_UNIQUE = "my-yAxis-unique";

// 矩形元素圆角值
export const RECT_RADIUS = 4;

// 点击目标枚举
export const MOUSE_TARGET_ENUM = {
    BLANK: 0, // 空白
    TITLE: 1, // 标题
    LEGEND: 2, // 图例
    XAXIS: 3, // x轴
    YAXIS: 4, // y轴
    VIEW: 5, // 绘图区域
};

// 坐标轴偏移量
export const AXIS_OFFSET_DIFF = 60;

// 全局变量
let RectInfo: any = {};
let RectSelection: any = null;

// 工具方法：解决像素位置导致的线条太细问题
export function toFixedPixel(pixel: number, diff = 0.5): number {
    return Math.floor(pixel) + diff;
}

// 移除选中框
export function unselectRect(echartsInstance: any, reset = true) {
    if (!echartsInstance) return;

    const zRender = echartsInstance.getZr();
    if (RectSelection) {
        zRender.remove(RectSelection);
    }

    if (reset) {
        RectInfo = {};
        RectSelection = null;
    }
}

// 创建矩形图形元素
export function createRectGraphic(rectOpts: any) {
    if (!rectOpts) return null;
    return new echarts.graphic.Rect(rectOpts);
}

// 向画布添加图形元素
export function addGraphic(graphic: any, zRender: any) {
    if (!graphic || !zRender) return;
    zRender.add(graphic);
}

// 选中框样式
export function getSelectionStyle() {
    return {
        fill: "transparent",
        stroke: "#409EFF",
        lineWidth: 2,
        opacity: 0.8,
    };
}

// 获取直角坐标系矩形
export function getGridRect(echartsInstance: any) {
    if (!echartsInstance) return RECT_PLACEHOLDER;

    try {
        return echartsInstance.getModel().getComponent("yAxis")?.axis?.grid?.getRect() || RECT_PLACEHOLDER;
    } catch (e) {
        return RECT_PLACEHOLDER;
    }
}

// 获取标题视图
function getTitleView(echartsInstance: any) {
    if (!echartsInstance) return RECT_PLACEHOLDER;

    try {
        const titleModel = echartsInstance.getModel().getComponent("title");
        if (!titleModel) return RECT_PLACEHOLDER;

        const titleView = echartsInstance._componentsViews?.find((c: any) => c.type === "title");

        if (!titleView?.group) return RECT_PLACEHOLDER;

        const { x = 0, y = 0 } = titleView.group;
        const rect = titleView.group._children?.find((child: any) => child.type === "text" || child.type === "group");

        if (!rect) return RECT_PLACEHOLDER;

        const boundingRect = rect.getBoundingRect();

        return {
            x: x + boundingRect.x,
            y: y + boundingRect.y,
            shape: {
                width: boundingRect.width,
                height: boundingRect.height,
                x: boundingRect.x,
                y: boundingRect.y,
            },
        };
    } catch (e) {
        console.warn("获取标题视图失败:", e);
        return RECT_PLACEHOLDER;
    }
}

// 获取图例视图
function getLegendView(echartsInstance: any) {
    if (!echartsInstance) return RECT_PLACEHOLDER;

    try {
        const legendView = echartsInstance._componentsViews?.find((c: any) => c.type === "legend");

        if (!legendView?.group) return RECT_PLACEHOLDER;

        const { x = 0, y = 0 } = legendView.group;
        const boundingRect = legendView.group.getBoundingRect();

        return {
            x: x + boundingRect.x,
            y: y + boundingRect.y,
            shape: {
                width: boundingRect.width,
                height: boundingRect.height,
                x: boundingRect.x,
                y: boundingRect.y,
            },
        };
    } catch (e) {
        console.warn("获取图例视图失败:", e);
        return RECT_PLACEHOLDER;
    }
}

// 获取标题选中框
function getTitleSelection(zRender: any, echartsInstance: any) {
    const titleView = getTitleView(echartsInstance);
    const { x, y, shape } = titleView;

    if (!shape.width || !shape.height) {
        return {
            ignore: true,
            style: getSelectionStyle(),
        };
    }

    return {
        id: `${TITLE_UNIQUE}-selection`,
        x: toFixedPixel(x - 10),
        y: toFixedPixel(y - 10),
        shape: {
            r: RECT_RADIUS,
            width: toFixedPixel(shape.width + 20, 0),
            height: toFixedPixel(shape.height + 20, 0),
        },
        style: getSelectionStyle(),
        onclick: () => unselectRect(echartsInstance),
    };
}

// 获取图例选中框
function getLegendSelection(echartsInstance: any) {
    const legendView = getLegendView(echartsInstance);
    const { x, y, shape } = legendView;

    if (!shape.width || !shape.height) {
        return {
            ignore: true,
            style: getSelectionStyle(),
        };
    }

    return {
        id: `${LEGEND_UNIQUE}-selection`,
        x: toFixedPixel(x - 5),
        y: toFixedPixel(y - 5),
        shape: {
            r: RECT_RADIUS,
            width: toFixedPixel(shape.width + 10, 0),
            height: toFixedPixel(shape.height + 10, 0),
        },
        style: getSelectionStyle(),
        onclick: () => unselectRect(echartsInstance),
    };
}

// 获取X轴选中框列表
function getXAxisSelectionList(zRender: any, echartsInstance: any) {
    const echartsOption = echartsInstance.getOption();
    if (!echartsOption) return [];

    const xAxisList = echartsOption.xAxis || [];
    const { x: gridX, y: gridY, width: gridW, height: gridH } = getGridRect(echartsInstance);

    return xAxisList.map((xAxis: any, index: number) => {
        const position = xAxis.position || "bottom";
        const offset = xAxis.offset || 0;
        let y = 0;

        if (position === "bottom") {
            y = gridY + gridH + offset - 10;
        } else if (position === "top") {
            y = gridY - offset - AXIS_OFFSET_DIFF + 10;
        }

        return {
            id: `${X_AXIS_UNIQUE}-selection-${index}`,
            x: toFixedPixel(gridX - AXIS_OFFSET_DIFF / 2),
            y: toFixedPixel(y),
            shape: {
                r: RECT_RADIUS,
                width: toFixedPixel(gridW + AXIS_OFFSET_DIFF, 0),
                height: toFixedPixel(AXIS_OFFSET_DIFF, 0),
            },
            style: getSelectionStyle(),
            onclick: () => unselectRect(echartsInstance),
        };
    });
}

// 获取Y轴选中框列表
function getYAxisSelectionList(zRender: any, echartsInstance: any) {
    const echartsOption = echartsInstance.getOption();
    if (!echartsOption) return [];

    const yAxisList = echartsOption.yAxis || [];
    const { x: gridX, y: gridY, width: gridW, height: gridH } = getGridRect(echartsInstance);

    return yAxisList.map((yAxis: any, index: number) => {
        const position = yAxis.position || "left";
        const offset = yAxis.offset || 0;
        let x = 0;

        if (position === "right") {
            x = gridX + gridW + offset - 10;
        } else if (position === "left") {
            x = gridX - offset - AXIS_OFFSET_DIFF + 10;
        }

        return {
            id: `${Y_AXIS_UNIQUE}-selection-${index}`,
            x: toFixedPixel(x),
            y: toFixedPixel(gridY - AXIS_OFFSET_DIFF / 2),
            shape: {
                r: RECT_RADIUS,
                width: toFixedPixel(AXIS_OFFSET_DIFF, 0),
                height: toFixedPixel(gridH + AXIS_OFFSET_DIFF, 0),
            },
            style: getSelectionStyle(),
            onclick: () => unselectRect(echartsInstance),
        };
    });
}

// 暴露的选择方法
export function selectTitle(echartsInstance: any, callback?: Function) {
    if (!echartsInstance) return;

    unselectRect(echartsInstance);

    const zRender = echartsInstance.getZr();
    const rectOpts = getTitleSelection(zRender, echartsInstance);

    if (rectOpts.ignore) return;

    RectInfo.type = MOUSE_TARGET_ENUM.TITLE;
    RectSelection = createRectGraphic(rectOpts);
    addGraphic(RectSelection, zRender);

    if (callback) callback(MOUSE_TARGET_ENUM.TITLE, null);
}

export function selectLegend(echartsInstance: any, callback?: Function) {
    if (!echartsInstance) return;

    unselectRect(echartsInstance);

    const zRender = echartsInstance.getZr();
    const rectOpts = getLegendSelection(echartsInstance);

    if (rectOpts.ignore) return;

    RectInfo.type = MOUSE_TARGET_ENUM.LEGEND;
    RectSelection = createRectGraphic(rectOpts);
    addGraphic(RectSelection, zRender);

    if (callback) callback(MOUSE_TARGET_ENUM.LEGEND, null);
}

export function selectXAxis(xAxisIndex: number, echartsInstance: any, callback?: Function) {
    if (!echartsInstance) return;

    unselectRect(echartsInstance);

    const zRender = echartsInstance.getZr();
    const rectOpsList = getXAxisSelectionList(zRender, echartsInstance);
    const rectOpts = rectOpsList[xAxisIndex];

    if (!rectOpts) return;

    RectInfo.type = MOUSE_TARGET_ENUM.XAXIS;
    RectInfo.xAxisIndex = xAxisIndex;
    RectSelection = createRectGraphic(rectOpts);
    addGraphic(RectSelection, zRender);

    if (callback) callback(MOUSE_TARGET_ENUM.XAXIS, xAxisIndex);
}

export function selectYAxis(yAxisIndex: number, echartsInstance: any, callback?: Function) {
    if (!echartsInstance) return;

    unselectRect(echartsInstance);

    const zRender = echartsInstance.getZr();
    const rectOpsList = getYAxisSelectionList(zRender, echartsInstance);
    const rectOpts = rectOpsList[yAxisIndex];

    if (!rectOpts) return;

    RectInfo.type = MOUSE_TARGET_ENUM.YAXIS;
    RectInfo.yAxisIndex = yAxisIndex;
    RectSelection = createRectGraphic(rectOpts);
    addGraphic(RectSelection, zRender);

    if (callback) callback(MOUSE_TARGET_ENUM.YAXIS, yAxisIndex);
}

// 检测点击区域
export function detectClickedRegion(params: any, echartsInstance: any): { type: number; index?: number } {
    if (!params || !echartsInstance) {
        return { type: MOUSE_TARGET_ENUM.BLANK };
    }

    const { event } = params;
    if (!event) {
        return { type: MOUSE_TARGET_ENUM.BLANK };
    }

    const { offsetX, offsetY } = event;

    // 检测标题
    const titleView = getTitleView(echartsInstance);
    if (titleView.shape.width > 0 && titleView.shape.height > 0) {
        const { x, y, shape } = titleView;
        if (offsetX >= x && offsetX <= x + shape.width && offsetY >= y && offsetY <= y + shape.height) {
            return { type: MOUSE_TARGET_ENUM.TITLE };
        }
    }

    // 检测图例
    const legendView = getLegendView(echartsInstance);
    if (legendView.shape.width > 0 && legendView.shape.height > 0) {
        const { x, y, shape } = legendView;
        if (offsetX >= x && offsetX <= x + shape.width && offsetY >= y && offsetY <= y + shape.height) {
            return { type: MOUSE_TARGET_ENUM.LEGEND };
        }
    }

    // 检测坐标轴
    const { x: gridX, y: gridY, width: gridW, height: gridH } = getGridRect(echartsInstance);
    const echartsOption = echartsInstance.getOption();

    // 检测X轴
    const xAxisList = echartsOption.xAxis || [];
    for (let i = 0; i < xAxisList.length; i++) {
        const xAxis = xAxisList[i];
        const position = xAxis.position || "bottom";
        const offset = xAxis.offset || 0;

        let axisY = 0;
        if (position === "bottom") {
            axisY = gridY + gridH + offset;
        } else if (position === "top") {
            axisY = gridY - offset;
        }

        if (
            offsetX >= gridX - AXIS_OFFSET_DIFF / 2 &&
            offsetX <= gridX + gridW + AXIS_OFFSET_DIFF / 2 &&
            offsetY >= axisY - AXIS_OFFSET_DIFF / 2 &&
            offsetY <= axisY + AXIS_OFFSET_DIFF / 2
        ) {
            return { type: MOUSE_TARGET_ENUM.XAXIS, index: i };
        }
    }

    // 检测Y轴
    const yAxisList = echartsOption.yAxis || [];
    for (let i = 0; i < yAxisList.length; i++) {
        const yAxis = yAxisList[i];
        const position = yAxis.position || "left";
        const offset = yAxis.offset || 0;

        let axisX = 0;
        if (position === "left") {
            axisX = gridX - offset;
        } else if (position === "right") {
            axisX = gridX + gridW + offset;
        }

        if (
            offsetX >= axisX - AXIS_OFFSET_DIFF / 2 &&
            offsetX <= axisX + AXIS_OFFSET_DIFF / 2 &&
            offsetY >= gridY - AXIS_OFFSET_DIFF / 2 &&
            offsetY <= gridY + gridH + AXIS_OFFSET_DIFF / 2
        ) {
            return { type: MOUSE_TARGET_ENUM.YAXIS, index: i };
        }
    }

    return { type: MOUSE_TARGET_ENUM.BLANK };
}
