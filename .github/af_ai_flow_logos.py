from pathlib import Path

p = Path('src/data/partners.ts')
t = p.read_text(encoding='utf-8')
old = "{ name: 'Hugging Face', url: 'https://huggingface.co/', domain: 'huggingface.co', description: 'Open AI models hub' },"
new = "{ name: 'Hugging Face', url: 'https://huggingface.co/', domain: 'huggingface.co', description: 'Open AI models hub', dark: true },"
assert t.count(old) == 1, 'Hugging Face entry not found once'
p.write_text(t.replace(old, new), encoding='utf-8')
print('patched')
