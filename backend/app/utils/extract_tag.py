import re

def extract_defect_type(text: str) -> str:
    """
    从分析文本中提取缺陷类型，如“该缺陷属于设备用房类”
    """
    if not text:
        return ""

    patterns = [
        # 中文模式
        r"该缺陷属于([^\s，。；\n]+)",
        r"属于([^\s，。；\n]+)类",
        r"类型为([^\s，。；\n]+)",
        r"缺陷类型[:：]?\s*([^\s，。；\n]+)",

        # 英文模式
        r"(?:defect|damage|issue) type(?::|is)?\s*([A-Za-z\s/-]+?)(?:[\.,]|\n|$)",
        # 匹配 "Defect Type: X" 或 "Defect Type is X"
        r"(?:this|the) (?:is|appears to be|seems to be) (?:a|an)\s*([A-Za-z\s/-]+?)(?:[\.,]|\n|$)",  # 匹配 "This is a X"
        r"(?:identified|classified) as(?::|a)?\s*([A-Za-z\s/-]+?)(?:[\.,]|\n|$)",  # 匹配 "identified as X"
        r"this defect is (?:a|an)\s*([A-Za-z\s/-]+?)(?:[\.,]|\n|$)",  # 匹配 "This defect is a X"
        r"characterized as (?:a|an)\s*([A-Za-z\s/-]+?)(?:[\.,]|\n|$)",  # 匹配 "characterized as a X"
        r"categorized as (?:a|an)?\s*([A-Za-z\s/-]+?)(?:[\.,]|\n|$)",  # 匹配 "categorized as X"
    ]

    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            return match.group(1)

    return ""
