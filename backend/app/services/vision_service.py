import os
import time
import torch
from io import BytesIO
from PIL import Image
from transformers import AutoTokenizer, AutoProcessor, AutoModelForImageTextToText
from peft import PeftModel

# Default paths - adjust as needed
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))

# 基于当前目录构造模型路径（相对于 backend/app/services/vision.py）
DEFAULT_BASE_MODEL_PATH = os.path.abspath(os.path.join(CURRENT_DIR, "../../../models/qwen2.5-vl-unsloth"))
DEFAULT_PEFT_MODEL_PATH = os.path.abspath(os.path.join(CURRENT_DIR, "../../../models/qwen2.5-vl-defect"))
DEFAULT_INSTRUCTION = (
    "你是一位土木工程领域的专家，拥有丰富的一线公路隧道维护和运营经验。"
    "请根据以下图片，对隧道缺陷进行专业评估，指出缺陷类型、特征、位置及严重程度，给出专业意见。"
)
TARGET_SIZE = (512, 512)


class VisionService:
    def __init__(self, base_model_path=None, peft_model_path=None):
        self.base_model_path = base_model_path or DEFAULT_BASE_MODEL_PATH
        self.peft_model_path = peft_model_path or DEFAULT_PEFT_MODEL_PATH
        self.tokenizer = None
        self.processor = None
        self.model = None
        self.initialized = False

    async def initialize(self):
        """异步初始化模型"""
        if not self.initialized:
            print("初始化视觉语言模型...")
            print(f"Using base model path: {self.base_model_path}")
            print(f"Using PEFT model path: {self.peft_model_path}")

            os.environ['TRANSFORMERS_OFFLINE'] = '1'

            # Use torch.cuda if available, otherwise CPU
            self.device = "cuda"

            # Initialize tokenizer and processor
            self.tokenizer = AutoTokenizer.from_pretrained(self.base_model_path)
            self.processor = AutoProcessor.from_pretrained(self.base_model_path, use_fast=True)

            # Load base model
            base_model = AutoModelForImageTextToText.from_pretrained(self.base_model_path)

            # Load PEFT model
            self.model = PeftModel.from_pretrained(base_model, self.peft_model_path)
            self.model = self.model.to(self.device)

            self.initialized = True
            print("视觉语言模型加载完成")

    async def process_image(self, image_data, instruction=DEFAULT_INSTRUCTION, settings=None):
        """处理图像并生成分析结果"""
        if not self.initialized:
            await self.initialize()

        # Start timing
        start_time = time.time()

        # Apply settings if provided
        temperature = settings.get("temperature", 1.5) if settings else 1.5
        min_p = settings.get("min_p", 0.1) if settings else 0.1
        max_tokens = settings.get("max_tokens", 1024) if settings else 1024

        try:
            # 将二进制数据转换为图像对象
            image = Image.open(BytesIO(image_data)).convert("RGB")
            image = image.resize(TARGET_SIZE, Image.BILINEAR)

            # 构建消息格式
            messages = [
                {
                    "role": "user",
                    "content": [
                        {"type": "image", "image": image},
                        {"type": "text", "text": instruction}
                    ]
                }
            ]
            print(messages)

            # 使用正确的chat模板处理输入
            inputs = self.processor.apply_chat_template(
                messages,
                add_generation_prompt=True,
                tokenize=True,
                return_dict=True,
                return_tensors="pt"
            ).to(self.device)

            # 生成输出
            with torch.no_grad():
                generated_ids = self.model.generate(
                    **inputs,
                    max_new_tokens=max_tokens,
                    do_sample=True,
                    temperature=temperature,
                    min_p=min_p,
                )

            # 解码输出，只取新生成的部分
            generated_ids_trimmed = [
                out_ids[len(in_ids):] for in_ids, out_ids in zip(inputs.input_ids, generated_ids)
            ]
            output_text = self.processor.batch_decode(
                generated_ids_trimmed,
                skip_special_tokens=True,
                clean_up_tokenization_spaces=False
            )[0]

            # Calculate processing time
            processing_time = time.time() - start_time

            return {
                "success": True,
                "text": output_text,
                "prompt_tokens": len(inputs.input_ids[0]),
                "completion_tokens": len(generated_ids_trimmed[0]),
                "processing_time": processing_time
            }
        except Exception as e:
            return {"success": False, "error": str(e)}


# Create an instance that can be imported by other modules
vision_service = VisionService()