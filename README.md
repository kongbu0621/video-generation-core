# video-generation-core

生成并核对单个运动镜头。使用者要在进入剪辑前发现镜头少帧、帧率不符或后端丢弃首尾帧要求等问题。

支持静图居中推近的本地预演，也可向注入的后端提交文字、首帧或首尾帧条件，读取返回媒体中的帧数、平均帧率、尺寸与时长。

## 在本地试用

Node.js 22 以上。安装 FFmpeg 和 ffprobe，确保在 PATH 上。源码无第三方 npm 依赖，进入仓库根目录运行。

```sh
npm run check
npm run demo
```

示例通过 lavfi、PNG、zoompan 和 libx264 从合成图导出 360×640、24 fps、48 帧的 push.mp4，并打印读回的尺寸与时长。

## 当前边界

本地推近仅供预演。尚未内置 AI 模型，也不判断实际内容是否遵循指令或匹配首尾帧。仓库使用独立的公开示例，避免上传业务参数、受限媒体、凭据或本机路径。

[需求](docs/requirements.md) · [架构与接口](docs/architecture.md) · [实施与验收](docs/implementation.md) · [建仓依据](docs/formation.md)
