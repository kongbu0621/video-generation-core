# 架构 · 生成并核对单个运动镜头

## 单镜头接口

从 `index.mjs` 导入。spec 含 width、height、fps 和 frames。宽高为 2 至 4096 的偶数，帧率为 1 至 120 的整数，长度为正整数帧且不超过 30 秒。

- `pushIn({...spec, start})` 接收静态 PNG Buffer，居中裁切到目标比例，使用 zoompan 生成无声 H.264 MP4 Buffer。
- `await generateClip({...spec, prompt, start?, end?}, provider)` 接收非空文字和可选图像 Buffer。provider.modes 声明 text、image 或 endpoints，render 接收包含 mode 的条件并返回无声视频 Buffer。仅指定尾帧、未声明的模式和空输出都失败。返回 {bytes, measured}。
- `inspectClip(path, spec)` 用 ffprobe 数帧并检查唯一视频流，FFmpeg 全量解码，返回 {frames, fps, seconds, width, height}。测量针对视频流，未校验所有帧间距或容器品牌。

## 运行约束

仅处理可信本地媒体和后端。单次子进程限时 180 秒。临时目录按次隔离并在退出时清理。后端调用超时、取消和最终文件保存由调用方管理。

## 演进边界

帧约束和单镜头取回可独立升级。调用方持有输入版本和最终采用权。改变时间单位、字段意义或失败语义时保留当前样例用于回归，破坏兼容性的版本由调用方显式切换。
