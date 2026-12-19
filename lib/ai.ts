import { openai, type OpenAILanguageModelResponsesOptions } from '@ai-sdk/openai'

// 所有 API route 共用的模型設定，換模型時只需要改這裡
export const storyModel = openai('gpt-6-luna')

// 明確指定 reasoning effort：預設值未公開，而推理 token 會計入 maxOutputTokens，
// 推理太多可能讓結構化 JSON 被截斷。'none' 回應最快、成本最低
export const storyModelOptions = {
  openai: {
    reasoningEffort: 'none',
  } satisfies OpenAILanguageModelResponsesOptions,
}
