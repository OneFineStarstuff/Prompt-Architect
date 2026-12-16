import re

with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

# 1. Update StructuredPromptItem interface
intf_search = """export interface StructuredPromptItem {
  id: string;
  title: string;
  description: string;
  functionCategory: PromptFunctionCategory;
  keywords: string[];
  tags: string[];
  content: string;"""
intf_replace = """export interface StructuredPromptItem {
  id: string;
  title: string;
  description: string;
  userNotes: string;
  associatedAITask: string;
  functionCategory: PromptFunctionCategory;
  keywords: string[];
  tags: string[];
  content: string;"""
content = content.replace(intf_search, intf_replace)

with open("src/components/PromptLibrary.tsx", "w") as f:
    f.write(content)
