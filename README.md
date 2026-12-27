# video-generation-core

生成并核对单个运动镜头。使用者要在进入剪辑前发现镜头少帧、帧率不符或后端丢弃首尾帧要求等问题。

支持静图居中推近的本地预演，也可向注入的后端提交文字、首帧或首尾帧条件，读取返回媒体中的帧数、平均帧率、尺寸与时长。

**接入提案 · 静止接缓推与独立动作**　[需求](docs/requirements.md#静止接缓推与独立动作) · [架构](docs/architecture.md#静止接缓推与独立动作) · [实施与验收](docs/implementation.md#静止接缓推与独立动作)。沿用现有接口，新增场景待验证。

**下一阶段设计 · 镜头逐帧检查与抽样**　[需求](docs/requirements.md#下一阶段需求) · [架构](docs/architecture.md#下一阶段架构) · [实施与验收](docs/implementation.md#下一阶段实施与验收)。提案中的新接口尚未发布。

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
