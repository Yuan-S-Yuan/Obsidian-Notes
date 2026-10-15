from pathlib import Path
import pypdfium2 as pdfium
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]
pages={'RadarLLM':[3,4],'Pose':[5],'Benchmark':[4,7],'mmExpert':[2,6],'RAGent':[3,7],'HoloLLM':[4],'TENT':[4,10,11]}
thumbs=[]
for name,nums in pages.items():
 doc=pdfium.PdfDocument(root/'sources'/f'{name}.pdf')
 for n in nums:
  im=doc[n-1].render(scale=2).to_pil().convert('RGB');im.save(root/'qa'/f'{name}-p{n}.png')
  th=im.copy();th.thumbnail((400,560));card=Image.new('RGB',(420,600),'#ddd');card.paste(th,((420-th.width)//2,30));ImageDraw.Draw(card).text((10,10),f'{name} p{n}',fill='black');thumbs.append(card)
for i in range(0,len(thumbs),6):
 canvas=Image.new('RGB',(1260,1200),'white')
 for j,t in enumerate(thumbs[i:i+6]):canvas.paste(t,((j%3)*420,(j//3)*600))
 canvas.save(root/'qa'/f'sources-{i//6}.jpg')
