import {
  env, AutoTokenizer, AutoProcessor, RawImage,
  CLIPTextModelWithProjection, CLIPVisionModelWithProjection,
} from '@huggingface/transformers';

env.allowLocalModels = false;
const MODEL = 'Xenova/clip-vit-base-patch32';

const load = () => Promise.all([
  AutoTokenizer.from_pretrained(MODEL),
  CLIPTextModelWithProjection.from_pretrained(MODEL, { dtype: 'q8' }),
  AutoProcessor.from_pretrained(MODEL, {}),
  CLIPVisionModelWithProjection.from_pretrained(MODEL, { dtype: 'q8' }),
]);
let models: ReturnType<typeof load> | null = null;
const getModels = () =>
  (models ??= load().catch((e) => { models = null; throw e; }));

const normalize = (v: ArrayLike<number>) => {
  const a = Array.from(v);
  const len = Math.hypot(...a);
  return a.map((x) => x / len);
};

export const embedText = async (text: string) => {
  const [tokenizer, textModel] = await getModels();
  const inputs = tokenizer([text], { padding: true, truncation: true });
  const { text_embeds } = await textModel(inputs);
  return normalize(text_embeds.data as Float32Array);
};

export const embedImage = async (file: Blob) => {
  const [, , processor, visionModel] = await getModels();
  const inputs = await processor(await RawImage.fromBlob(file));
  const { image_embeds } = await visionModel(inputs);
  return normalize(image_embeds.data as Float32Array);
};

// векторы нормированы, поэтому скалярное произведение = косинусная близость
export const similarity = (a: number[], b: number[]) =>
  a.reduce((sum, x, i) => sum + x * b[i], 0);
