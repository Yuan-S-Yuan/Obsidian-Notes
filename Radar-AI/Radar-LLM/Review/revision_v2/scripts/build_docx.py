from pathlib import Path
import re,json
from docx import Document
from docx.shared import Cm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT,WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from PIL import Image
R=Path(__file__).resolve().parents[1]
TABLES=json.loads((R/'tables.json').read_text())
# OMML helpers produce native, editable Word mathematics.
def el(tag,*children):
 e=OxmlElement('m:'+tag)
 for c in children:e.append(c)
 return e
def r(s):
 t=el('t');t.text=s;rr=el('r',t);return rr
def roman(s):
 rr=r(s);pr=el('rPr',el('nor'));rr.insert(0,pr);return rr
def group(v):return [r(v)] if isinstance(v,str) else (v if isinstance(v,list) else [v])
def sub(b,s):return el('sSub',el('e',*group(b)),el('sub',*group(s)))
def sup(b,s):return el('sSup',el('e',*group(b)),el('sup',*group(s)))
def frac(a,b):return el('f',el('num',*group(a)),el('den',*group(b)))
def su(lo,hi,body):
 pr=el('naryPr');ch=el('chr');ch.set(qn('m:val'),'∑');pr.append(ch);lim=el('limLoc');lim.set(qn('m:val'),'subSup');pr.append(lim)
 if not hi:
  hide=el('supHide');hide.set(qn('m:val'),'1');pr.append(hide)
 return el('nary',pr,el('sub',*group(lo)),el('sup',*group(hi)),el('e',*group(body)))
def prod(lo,hi,body):
 n=su(lo,hi,body);n.find(qn('m:naryPr')).find(qn('m:chr')).set(qn('m:val'),'∏');return n
EQ={
'radar_basic':([sub('f','r'),r(' = '),frac('2SR','c'),r(' ;  '),sub('f','D'),r(' = '),frac('2v','λ')],1),
'attention':([roman('Attention'),r('(Q,K,V) = '),roman('softmax'),r('('),frac([r('Q'),sup('K','T')],r('√d')),r(')V')],2),
'lora':([r('W′ = W + '),frac('α','r'),r('BA')],3),
'contrast':([r('L = −log '),frac([roman('exp'),r('('),roman('sim'),r('('),sub('z','i'),r(','),sub('u','i'),r(')/τ)')],[su('j=1','N',[roman('exp'),r('('),roman('sim'),r('('),sub('z','i'),r(','),sub('u','j'),r(')/τ)')])])],4),
'radar_vq':([sub('k','t'),r(' = '),sub('arg min','k'),r(' ‖'),sub('F','t'),r(' − '),sub('e','k'),sup('‖','2'),r(' ;  '),sub('L','VQ'),r(' = '),sub('L','rec'),r(' + '),sub('L','emb'),r(' + '),sub('L','commit')],5),
'pose_loss':([sub('L','kin'),r(' = '),sub('L','p'),r(' + 5'),sub('L','r'),r(' + 10'),sub('L','l'),r(' + 2'),sub('L','b')],6),
'language':([r('p(A|Z,q) = '),prod('l=1','L',[r('p('),sub('a','l'),r('|Z,q,'),sub('a','<l'),r(')')])],7),
'umip':([sub('Q','0'),r(' = '),roman('Pool'),r('('),sub('Y','CLIP'),r(');  '),sub('Q','l'),r(' = '),roman('FFN'),r('('),roman('CrossAtt'),r('('),roman('SelfAtt'),r('('),sub('Q','l−1'),r('), K, V))')],8),
'if_signal':([sub('x','IF'),r('(t) = '),su('i=1','N',[sub('a','i'),sup('e',[r('j2π'),sub('τ','i'),r('('),sub('f','c'),r(' + St)')])])],9),
 'tent_align':([r('L = '),su('m','',[sub('α','m'),sub('L','mt')]),r(' + δ'),su('m<m′','',[sup('MMD','2'),r('('),sub('E','m'),r(', '),sub('E','m′'),r(')')])],10),
 'tent_predict':([r('ŷ = '),sub('arg max','c∈C'),roman('sim'),r('('),sub('f','radar'),r('(X), '),sub('g','text'),r('(c))')],11),
'anova':([sub('F','j'),r(' = '),frac(sub(sup('σ','2'),'between,j'),[sub(sup('σ','2'),'within,j'),r(' + ε')])],12),
'retrieval_vote':([r('π(c) = '),frac(su('d∈N','',[r('1['),sub('y','d'),r('=c]'),sub('w','d')]),su('d∈N','',sub('w','d')))],13)
}
D=Document(); sec=D.sections[0];sec.page_width=Cm(21);sec.page_height=Cm(29.7);sec.top_margin=Cm(2.2);sec.bottom_margin=Cm(2.0);sec.left_margin=Cm(2.5);sec.right_margin=Cm(2.5);sec.header_distance=Cm(.9);sec.footer_distance=Cm(.9)
for name in ['Normal','Body Text','Title','Subtitle','Heading 1','Heading 2','Heading 3','Caption']:
 st=D.styles[name];st.font.name='Times New Roman';st._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'Songti SC');st.font.color.rgb=RGBColor(0,0,0)
normal=D.styles['Normal'];normal.font.size=Pt(11);normal.paragraph_format.line_spacing=1.25;normal.paragraph_format.space_after=Pt(5);normal.paragraph_format.widow_control=True
for n,size in [('Title',22),('Subtitle',12),('Heading 1',16),('Heading 2',13),('Heading 3',11.5)]:
 st=D.styles[n];st.font.size=Pt(size);st.font.bold=n!='Subtitle';st.paragraph_format.space_before=Pt(16 if n!='Title' else 0);st.paragraph_format.space_after=Pt(8);st.paragraph_format.keep_with_next=True;st.paragraph_format.page_break_before=False;st._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'Heiti SC')
D.styles['Caption'].font.size=Pt(9);D.styles['Caption'].font.italic=False;D.styles['Caption'].font.bold=False;D.styles['Caption'].paragraph_format.line_spacing=1.15;D.styles['Caption'].paragraph_format.space_after=Pt(8)
# Footer pagination, unobtrusive for a long academic review.
p=sec.footer.paragraphs[0];p.alignment=WD_ALIGN_PARAGRAPH.CENTER
for txt in ['第 ',None,' 页']:
 if txt is not None:p.add_run(txt)
 else:
  f=OxmlElement('w:fldSimple');f.set(qn('w:instr'),'PAGE');p._p.append(f)
for rr in p.runs:rr.font.size=Pt(9)
props=D.core_properties;props.title='毫米波雷达人体活动感知计算研究综述';props.subject='毫米波人体感知的科学问题与研究方法综述';props.author='';props.keywords='毫米波雷达,人体活动识别,雷达语言模型,运动学,跨域泛化';props.comments=''

def table(key):
 title,heads,rows,widths=TABLES[key]
 p=D.add_paragraph(title,style='Caption');p.paragraph_format.keep_with_next=True
 t=D.add_table(rows=1,cols=len(heads));t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
 for c,w in zip(t.columns,widths):c.width=Cm(w)
 for i,h in enumerate(heads):t.rows[0].cells[i].text=h
 for row in rows:
  cells=t.add_row().cells
  for i,s in enumerate(row):cells[i].text=s
 for ri,row in enumerate(t.rows):
  trpr=row._tr.get_or_add_trPr();trpr.append(OxmlElement('w:cantSplit'))
  if ri==0:trpr.append(OxmlElement('w:tblHeader'))
  for ci,c in enumerate(row.cells):
   c.width=Cm(widths[ci]);c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
   tcpr=c._tc.get_or_add_tcPr();borders=OxmlElement('w:tcBorders')
   for side in ['top','left','bottom','right']:
    e=OxmlElement('w:'+side);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'D9D9D9');borders.append(e)
   tcpr.append(borders);marg=OxmlElement('w:tcMar')
   for k,v in [('top','95'),('bottom','95'),('left','95'),('right','95')]:
    e=OxmlElement('w:'+k);e.set(qn('w:w'),v);e.set(qn('w:type'),'dxa');marg.append(e)
   tcpr.append(marg)
   if ri==0:
    sh=OxmlElement('w:shd');sh.set(qn('w:fill'),'E7EDF3');tcpr.append(sh)
   for p in c.paragraphs:
    p.paragraph_format.space_after=Pt(0);p.paragraph_format.line_spacing=1.15;p.paragraph_format.keep_with_next=ri<len(t.rows)-1
    # Numeric columns centered, narrative columns left aligned.
    p.alignment=WD_ALIGN_PARAGRAPH.CENTER if ri==0 or (ci>0 and re.fullmatch(r'[0-9.／%]+',p.text)) else WD_ALIGN_PARAGRAPH.LEFT
    for rr in p.runs:rr.font.size=Pt(9.5);rr.bold=ri==0
 p=D.add_paragraph();p.paragraph_format.space_after=Pt(1);p.paragraph_format.space_before=Pt(0);p.paragraph_format.line_spacing=1;p.add_run().font.size=Pt(2)
 # Source locator directly below data tables.
 sources={'pose_results':'数据来源：文献[@mind]表2；各指标沿用原文0—100尺度。','tent_results':'数据来源：文献[@tent]表I、IV、V；未见类结果为原文相应划分的均值。','ragent_results':'数据来源：文献[@ragent]表2—3；结果均为百分数。'}
 if key in sources:D.add_paragraph(cite(sources[key]),style='Caption')

def eq(key):
 nodes,num=EQ[key];p=D.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.keep_with_next=True;p.paragraph_format.space_before=Pt(6);p.paragraph_format.space_after=Pt(8)
 math=el('oMath',*nodes);p._p.append(math);p.add_run(f'    （{num}）').font.size=Pt(10)

def fig(key,caption):
 path=R.parent/'figures'/f'{key}.png';im=Image.open(path);w,h=im.size
 width=min(16, 8.0 if key=='ragent_council' else 16)
 p=D.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.keep_with_next=True;p.paragraph_format.space_before=Pt(5);p.paragraph_format.space_after=Pt(3)
 run=p.add_run();shape=run.add_picture(str(path),width=Cm(width));shape._inline.docPr.set('descr',caption)
 p=D.add_paragraph(caption,style='Caption');p.alignment=WD_ALIGN_PARAGRAPH.CENTER

refs=json.loads((R/'references.json').read_text());order=[]
def cite(value):
 def repl(m):
  ids=[];locs=[]
  for part in m.group(1).split(';'):
   pieces=part.split('，',1);key=pieces[0]
   if key not in refs:raise ValueError(key)
   if key not in order:order.append(key)
   ids.append(str(order.index(key)+1))
   if len(pieces)>1:locs.append(pieces[1])
  return '['+', '.join(sorted(set(ids),key=int))+']'+('（'+'；'.join(locs)+'）' if locs else '')
 return re.sub(r'\[@([^\]]+)\]',repl,value)
text=cite((R/'report.md').read_text());paras=[]
text+='\n## 参考文献\n'+'\n'.join('['+str(i+1)+'] '+refs[k] for i,k in enumerate(order))
(R/'report_numbered.md').write_text(text)

for line in text.splitlines():
 line=line.strip()
 if not line:continue
 if line.startswith('# '):
  p=D.add_paragraph('毫米波雷达人体活动感知\n与大模型融合研究综述','Title');p.alignment=WD_ALIGN_PARAGRAPH.CENTER
 elif line.startswith('## '):
  heading=line[3:];p=D.add_paragraph(heading,'Heading 1')
  if heading.startswith(('7 ','参考','附录')):p.paragraph_format.page_break_before=True
 elif line.startswith('#### '):D.add_paragraph(line[5:],'Heading 3')
 elif line.startswith('### '):D.add_paragraph(line[4:],'Heading 2')
 elif line.startswith('[TABLE '):table(line[7:-1])
 elif line.startswith('[EQ '):eq(line[4:-1])
 elif line.startswith('[FIG '):
  key,cap=line[5:-1].split('|',1);fig(key,cap)
 elif line.startswith('面向语言'):
  D.add_paragraph(line,'Subtitle');p=D.add_paragraph('文献核验日期  2026年10月15日');p.paragraph_format.space_after=Pt(12);p.runs[0].font.size=Pt(10)
 else:
  p=D.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY
  pos=0
  for match in re.finditer(r'([A-Za-zατ])_([A-Za-z0-9]+|<l)',line):
   p.add_run(line[pos:match.start()]);p._p.append(el('oMath',sub(match.group(1),match.group(2))));pos=match.end()
  p.add_run(line[pos:])
  if not line.startswith('关键词') and not re.match(r'^\[\d+\]',line):p.paragraph_format.first_line_indent=Pt(22)
  if re.match(r'^\[\d+\]',line):
   p.alignment=WD_ALIGN_PARAGRAPH.LEFT;p.paragraph_format.first_line_indent=Cm(-.65);p.paragraph_format.left_indent=Cm(.65);p.paragraph_format.line_spacing=1.15;p.paragraph_format.space_after=Pt(2);p.paragraph_format.keep_together=True
   for rr in p.runs:rr.font.size=Pt(10)
# Set document language and ensure math uses an installed serif math font.
settings=D.settings.element
mathpr=el('mathPr');mf=el('mathFont');mf.set(qn('m:val'),'Cambria Math');mathpr.append(mf);settings.append(mathpr)
lang=OxmlElement('w:lang');lang.set(qn('w:val'),'en-US');lang.set(qn('w:eastAsia'),'zh-CN');D.styles['Normal']._element.get_or_add_rPr().append(lang)
# Avoid automatic hyphenation and preserve image/figure captions as a unit.
a=OxmlElement('w:autoHyphenation');a.set(qn('w:val'),'false');settings.append(a)
for pp in D.element.xpath('.//w:p'):
 pr=pp.get_or_add_pPr();snap=OxmlElement('w:snapToGrid');snap.set(qn('w:val'),'0');pr.append(snap)
for node in D.styles.element.xpath('.//w:pBdr') + D.element.xpath('.//w:pBdr'):
 node.getparent().remove(node)
output=R/'毫米波雷达人体活动感知与大模型融合研究综述_修订版.docx';D.save(output)
print(json.dumps({'file':str(output),'characters':len(text),'cjk_characters':len(re.findall(r'[\u4e00-\u9fff]',text)),'tables':len(D.tables),'figures':len(D.inline_shapes),'equations':len(EQ),'paragraphs':len(D.paragraphs)},ensure_ascii=False,indent=2))
