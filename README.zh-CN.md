# ESP 圆形触控屏设计

[English](README.md) · **简体中文**

一套面向 **360 × 360 ESP 圆形触控屏**的设计系统和交互原型。五个桌宠工具共用一块圆屏，以代码生成渐变，并通过舒适的触控尺寸、圆周交互和左右滑动组织操作。

[下载离线原型](demo/round-esp-touch-screen.html) · [设计系统](DESIGN.md) · [工具规范](TOOLS.md)

![英文原型总览，展示备忘录、番茄钟、闹钟、敲木鱼和形象工作台](docs/screenshots/gallery.png)

## 离线体验

在 GitHub 打开[原型文件](demo/round-esp-touch-screen.html)，点击 **Download raw file** 下载，再用浏览器打开保存的 HTML。右上角可切换 **English** 和 **中文**。原型首页包含五个可操作工具、十种可切换配色和设计规范。

点击工具旁的箭头进入原尺寸单屏，在圆屏上左右滑动即可切换工具。圆屏获取键盘焦点后，也可以按左右方向键切换。

## 一块圆屏，五个工具

| 备忘录 | 番茄钟 | 闹钟 |
| --- | --- | --- |
| <img src="docs/screenshots/memo.png" width="240" alt="备忘录，显示紫色滚动弧和六条待办的计数"> | <img src="docs/screenshots/focus-timer.png" width="240" alt="正在倒计时的番茄钟，两侧显示蓝色进度弧"> | <img src="docs/screenshots/alarm.png" width="240" alt="每天 07:30 的闹钟，圆周有两个闹钟标记"> |
| 八条示例可连续上下滚动，未完成项靠前。点击整行可标记完成或恢复待办。 | 专注和休息分别设定。待机时可拖外圈或上下滑动数字，将时长设为 1–60 分钟。倒计时中蓝色弧线从两侧对称收缩。 | 点击圆周上的两个标记切换闹钟。拖动外圈或上下滑动小时、分钟数字来设定时间，可切换每天和单次。 |

| 敲木鱼 | 形象工作台 | 外壳识别 |
| --- | --- | --- |
| <img src="docs/screenshots/woodfish.png" width="240" alt="金色木鱼与八次敲击的计数"> | <img src="docs/screenshots/shell-studio.png" width="240" alt="已登记的云鲸领航员外壳，带青色剪影和问候"> | <img src="docs/screenshots/shell-identification.png" width="240" alt="外壳识别显示模拟的地磁 X、Y、Z 读数和 98% 置信度"> |
| 点击木鱼，累计敲击次数。 | 试戴新外壳，模拟语音命名，查看登记后的角色剪影和问候。 | 查看实时模拟地磁 X、Y、Z 和识别置信度，在登记档案里对照当前和上一个外壳的登记读数。 |

## 设计规范与固件交接

- [DESIGN.md](DESIGN.md) 定义整套设计系统，包括色彩、字体、圆形安全区、触控尺寸、控件状态与动效。
- [TOOLS.md](TOOLS.md) 说明各工具的手势、状态、原型默认值和真机可调项。
- [共享设计变量](design-system/tokens.css) 为网页提供样式，构建时同时生成供 LVGL 集成的 `dist/esp_round_styles.h`。

外壳识别和语音登记在网页原型中使用模拟数据。

## 从源码运行

安装 Node.js 后运行：

```sh
npm run dev
```

打开[中文原型首页](http://127.0.0.1:4318/)。网页原型运行时无需额外的 npm 依赖。

```sh
npm run check   # 检查源码与设计变量
npm run build   # 将离线 HTML、规范和 LVGL 头文件导出到 dist/
```

项目采用 [MIT 许可证](LICENSE)。
