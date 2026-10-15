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
TABLES={
'scope':('表1 七篇论文的任务定位与资源前提',['研究','核心输入与输出','训练或离线资源','主要定位'],[
['RadarLLM [1]','点云序列 → 动作描述','合成雷达文本；动作监督','离散令牌与仿真迁移'],['mmMind [2]','点云序列 → 描述与问答','真实雷达语言；训练用姿态','连续运动学表示'],['mmWave-QA [3]','文本化点云 → 选择题答案','预训练LLM；可选提示示例','免微调能力基准'],['mmExpert [4]','文本 → 频谱；频谱 → 文本','动作生成；电磁模拟；域随机化','数据生成与理解'],['RAGent [5]','DTM与RTM → 已知类标签','视频雷达知识库；开发集协议优化','部署免训练判别'],['HoloLLM [6]','不同传感模态 → 分类与文本','多模态数据；分类及语言监督','通用与专用表示融合'],['TENT [7]','单模态 → 候选类别','多传感器联合预训练；文本原型','未见类别识别']],[2.4,4.4,4.5,4.7]),
'needs':('表2 典型需求与必须核验的系统能力',['应用需求','目标输出','主要风险','建议评测'],[
['活动查询','类别、方向、部位','类别猜测替代观测','宏F1；属性准确率'],['过程理解','阶段、顺序、持续时间','窗口截断与事件混淆','时序准确率；边界误差'],['重复训练记录','次数、节律、幅度','重复次数与动作种类混淆','计数误差；周期误差'],['跨空间部署','新环境中稳定输出','多径、视角、设备变化','留域测试；最差域表现'],['长期辅助监测','事件与证据摘要','误报累积；记忆失真','每小时误报；事件召回'],['可信交互','可核查描述或拒答','不可观测意图被当作事实','事实错误率；风险覆盖曲线']],[3,4,4.5,4.5]),
'radar_results':('表3 RadarLLM 的原始描述实验结果摘录',['测试域与方法','ROUGE-L','BLEU-4','METEOR','CIDEr','BERTScore'],[
['合成域 RadarLLM','36.0','11.4','33.7','8.3','83.3'],['真实域 RadarLLM','28.8','5.0','25.7','4.0','81.4'],['真实域 AvatarGPT','28.8','4.2','25.6','5.6','81.4'],['真实域 Video-LLaMA2','28.8','4.3','28.6','7.0','80.1']],[5.1,2.1,2,2.3,1.9,2.6]),
'pose_results':('表4 mmMind 的主结果与关键消融',['模型或消融','描述 BERTScore','单轮QA %','多轮QA %','未见动作 %'],[
['完整模型','86.8','89.2','84.7','91.2'],['无姿态预训练','69.8','68.6','63.9','69.4'],['无辅助运动学损失','84.1','85.0','79.1','86.3'],['无时间编码器','77.5','81.2','73.8','73.1'],['替换为VQ令牌','76.6','79.4','73.5','81.9']],[5.2,2.7,2.6,2.6,2.9]),
'qa_results':('表5 mmWave-QA 揭示的代表性能力边界',['模型与提示','任务或条件','准确率 %','解释范围'],[
['GPT-5 零样本','动作识别','26.63','无示例；不微调'],['GPT-5 少样本加推理','动作识别','38.37','示例与推理提示共同作用'],['GPT-4o 零样本','静止／移动判断','4.00／92.00','明显偏向移动答案'],['GPT-4o 少样本加推理','静止／移动判断','68.00／72.80','类别均衡性改善'],['GPT-4o 少样本加推理','不同动作数为4','22.50','不是单一动作重复计数'],['GPT-4o 少样本加推理','前一／后一动作','31.20／36.00','时序关联仍有明显困难']],[4.4,4.2,3.1,4.3]),
'ragent_results':('表6 RAGent 的主要对照与消融',['设置','准确率 %','宏平均F1 %','证据含义'],[
['完整系统','93.39','93.61','检索、物理与语义联合'],['仅检索','65.00','61.64','近邻支持不足以独立消歧'],['LLM直接判断','13.10','13.85','无证据约束时性能较低'],['监督ViT','94.12','92.47','准确率高于完整系统'],['移除历史角色','73.60','73.21','检索是关键能力来源'],['移除物理角色','83.33','85.31','物理约束提供额外收益'],['移除观察角色','86.90','86.48','频谱语义具有互补性'],['移除离线自演化','88.24','87.81','协议优化仍贡献收益']],[4.4,2.7,3.1,5.8]),
'holo_results':('表7 HoloLLM 在 MM-Fi 上的毫米波分支结果',['数据划分','动作QA %','描述 METEOR','相对随机划分的QA变化'],[
['随机划分','95.8','29.6','基准'],['跨参与者','88.0','29.5','下降7.8个百分点'],['跨环境','61.4','24.5','下降34.4个百分点']],[4.2,3,3.5,5.3]),
 'tent_results':('表8 TENT 的毫米波结果及其适用口径',['数据与划分','已见类 %','未见类均值 %','注意事项'],[
['MM-Fi 随机划分','88.1','46.5','5个未见动作类别'],['MM-Fi 跨参与者','86.0','43.9','新增参与者变化'],['MM-Fi 跨环境','86.8','29.5','未见类别与环境变化叠加'],['mRI 三个未见划分','94.1','41.7','另一数据集实验；非直接迁移证明']],[4.6,2.5,3.4,5.5]),
'repr':('表9 雷达语言接口的可比维度',['表示或接口','优势','主要信息瓶颈','代表研究'],[
['离散点云令牌','压缩；统一词表；可生成','量化可能损失细微变化','RadarLLM'],['连续运动学令牌','保留连续状态；时序对应','依赖运动监督与标注质量','mmMind'],['点云数字文本','直接调用现成LLM','冗长；数值和时序推理有限','mmWave-QA'],['微多普勒频谱','速度模式与节律丰富','三维空间结构被压缩','mmExpert'],['DTM／RTM与显式特征','紧凑；可检查；便于检索','统计压缩与规则适用范围','RAGent'],['查询注入共享表示','兼顾语义与专用信号特征','模态预对齐及域移位限制','HoloLLM'],['文本原型语义空间','单模态推理；候选扩展方便','类别结构受训练语义覆盖限制','TENT']],[3.5,4.4,5.3,2.8]),
'zero':('表10 不同零样本与免训练设定的资源边界',['设定','目标阶段缺少什么','仍然使用什么','对应研究'],[
['仿真到真实零样本','真实目标训练样本','同类动作仿真与文本监督','RadarLLM；mmExpert'],['类别零样本','未见类传感器训练样本','其他动作训练；未见类文本','TENT；mmMind相关测试'],['零样本提示','任务示例与权重更新','预训练模型；输入格式及指令','mmWave-QA零样本行'],['少样本免微调','模型梯度更新','上下文中的标注示例','mmWave-QA少样本行'],['部署免训练','目标域重新拟合','离线知识库；标签；开发集优化','RAGent'],['多模态联合训练','不属于免训练设定','多模态监督及对齐训练','HoloLLM；TENT']],[3.5,4.3,5.1,3.1]),
'eval':('表11 建议采用的分层实验协议',['协议','隔离单位','核心问题','重点报告'],[
['同域基准','原始会话','表示是否有效','宏F1；属性及描述指标'],['跨参与者','完整参与者','执行风格变化','每人结果与置信区间'],['跨环境','完整房间或场地','传播与杂波变化','最差域；各域混淆'],['跨设备','雷达型号及参数配置','硬件分布变化','校准资源；性能下降'],['未见动作','动作类及其全部派生样本','语义组合迁移','S、U、H；候选词表'],['多因素联合变化','人、域、设备组合','真实部署难度','失败类别与覆盖率'],['连续流','完整长时记录','分割及事件记忆','事件F1；误报；延迟'],['证据反事实','可控输入扰动','答案是否依赖观测','时间倒置与输入删减响应']],[3.1,4.5,4.3,4.1]),
'plan':('表12 研究阶段与可审查产物',['阶段','主要工作','阶段产物','进入下一阶段的依据'],[
['一 基准与数据','核验划分；实现简单基线','数据卡；协议；复现记录','关键数值可追溯；无明显泄漏'],['二 连续表示','姿态监督；双路互补消融','编码器；属性评测；失败案例','感知属性与语义指标共同改善'],['三 证据推理','条件化检索；核验与拒答','证据记录；校准曲线','同覆盖率下事实错误减少'],['四 连续部署','事件记忆；选择性调用','时延报告；跨域实验','满足预设风险与计算预算']],[3.1,4.7,4.1,4.1]),
'audit':('表A1 关键结论的原文定位',['文献','主要核验位置','本文采用的关键证据'],[
['[1] RadarLLM','第3–5页方法；表1–4；附录C','128点；375段真实测试；真实指标并非全面领先'],['[2] mmMind','第3–7页；附录B、C','17.9小时；划分先于分窗；姿态监督与消融'],['[3] mmWave-QA','第3–7页；表1–3','86类；五类问题；静止偏差及动作数退化'],['[4] mmExpert','第3–9页；表2–3；图6–9','信号合成与域随机化；84.6%分类；74.2要点precision'],['[5] RAGent','第6–11页；表2–4；算法1','ANOVA与检索；93.39%；7.243秒；开发集优化'],['[6] HoloLLM','第4–8页；表1–3','UMIP；毫米波跨环境QA 61.4%；专用编码器消融'],['[7] TENT','第4–11页；表I、IV、V','对比与MMD；毫米波未见类46.5%至29.5%']],[3,5.2,7.8]),
 'terms':('表B1 常用术语及本文的使用范围',['术语','解释与边界'],[
['HAR','人体活动识别；通常输出类别，不自动包含完整过程理解。'],['Captioning','动作自然语言描述；需要单独核验运动事实与文本质量。'],['微多普勒','身体各散射点运动引起的多普勒结构；主要对应径向运动。'],['DTM／RTM','多普勒时间图／距离时间图；分别强调速度与径向位置变化。'],['连续令牌／离散令牌','连续嵌入／量化码本索引；不是原始采样是否连续的区别。'],['零样本类别识别','不使用目标类别传感器训练样本；通常允许目标类别文本。'],['部署免训练','新部署时不更新模型；仍可能依赖离线知识库与协议优化。'],['训练用特权监督','训练时使用姿态或视频，部署时不要求其作为输入。'],['证据忠实性','输出事实随实际观测而变化，并能定位到支持该事实的证据。'],['开放词汇与开放世界','前者可改变文本候选；后者还需发现未知、拒答及处理新情形。']],[4,12])
}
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
EQ={
'radar_vq':([sub('k','t'),r(' = '),sub('arg min','k'),r(' ‖'),sub('F','t'),r(' − '),sub('e','k'),sup('‖','2'),r(' ;  '),sub('L','VQ'),r(' = '),sub('L','rec'),r(' + '),sub('L','emb'),r(' + '),sub('L','commit')],1),
'pose_loss':([sub('L','kin'),r(' = '),sub('L','p'),r(' + 5'),sub('L','r'),r(' + 10'),sub('L','l'),r(' + 2'),sub('L','b')],2),
'qa_infer':([r('A = M(I, Q, T(P), E)')],3),
'if_signal':([sub('x','IF'),r('(t) = '),su('i=1','N',[sub('a','i'),sup('e',[r('j2π'),sub('τ','i'),r('('),sub('f','c'),r(' + St)')])])],4),
'retrieval':([sub('F','j'),r(' = '),frac([sub(sup('σ','2'),'between,j')],[sub(sup('σ','2'),'within,j'),r(' + ε')]),r(' ;  π(c) = '),frac([su('d∈N','',[r('1['),sub('y','d'),r('=c]'),sub('w','d')])],[su('d∈N','',sub('w','d'))])],5),
'umip':([sub('Q','0'),r(' = Pool('),sub('Y','CLIP'),r(');  '),sub('Q','l'),r(' = FFN(CrossAtt(SelfAtt('),sub('Q','l−1'),r('), K, V))')],6),
'tent_align':([r('L = '),su('m','',[sub('α','m'),sub('L','mt')]),r(' + δ'),su('m<m′','',sup('MMD','2')),r('('),sub('E','m'),r(', '),sub('E','m′'),r(')')],7),
'tent_predict':([r('ŷ = '),sub('arg max','c∈C'),roman('sim'),r('('),sub('f','radar'),r('(X), '),sub('g','text'),r('(c))')],8),
'evidence':([sub('e','i'),r(' = ('),sub('t','start'),r(', '),sub('t','end'),r(', trajectory, motion, spectrum, q, m)')],9),
'proposed_loss':([sub('L','total'),r(' = '),sub('λ','kin'),sub('L','kin'),r(' + '),sub('λ','spec'),sub('L','spec'),r(' + '),sub('λ','align'),sub('L','align'),r(' + '),sub('λ','cons'),sub('L','cons')],10),
'constrained':([r('ĉ = '),sub('arg max','c∈C(q)'),r(' ['),sub('s','repr'),r('(c) + α'),sub('s','retr'),r('(c) − βV(c | e, m)]')],11),
'metrics':([r('H = '),frac('2SU','S+U'),r(' ;  Risk(τ) = '),frac(sub('n','err,acc'),sub('n','acc'))],12)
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
props=D.core_properties;props.title='毫米波雷达人体活动感知计算研究综述';props.subject='七篇雷达语言感知研究的深度综述与研究方案';props.author='';props.keywords='毫米波雷达,人体活动识别,雷达语言模型,运动学,跨域泛化';props.comments=''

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
 sources={'radar_results':'数据来源：[1]，表1，PDF第6页；各分值沿用原表尺度。','pose_results':'数据来源：[2]，表2，PDF第7页；BERTScore与准确率均按原文0–100尺度。','qa_results':'数据来源：[3]，表2–3，PDF第6–7页。','ragent_results':'数据来源：[5]，表2–3，PDF第9–10页。','holo_results':'数据来源：[6]，表1，PDF第7页；仅列M列，即毫米波分支。','tent_results':'数据来源：[7]，表I、IV、V，PDF第7、10页；均值沿用原表定义。'}
 if key in sources:
  p=D.add_paragraph(sources[key],style='Caption')

def eq(key):
 nodes,num=EQ[key];p=D.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.keep_with_next=True;p.paragraph_format.space_before=Pt(6);p.paragraph_format.space_after=Pt(8)
 math=el('oMath',*nodes);p._p.append(math);p.add_run(f'    （{num}）').font.size=Pt(10)

def fig(key,caption):
 path=R/'figures'/f'{key}.png';im=Image.open(path);w,h=im.size
 width=min(16, 8.0 if key=='ragent_council' else 16)
 p=D.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.keep_with_next=True;p.paragraph_format.space_before=Pt(5);p.paragraph_format.space_after=Pt(3)
 run=p.add_run();shape=run.add_picture(str(path),width=Cm(width));shape._inline.docPr.set('descr',caption)
 p=D.add_paragraph(caption,style='Caption');p.alignment=WD_ALIGN_PARAGRAPH.CENTER

text=(R/'report.md').read_text();paras=[]
for line in text.splitlines():
 line=line.strip()
 if not line:continue
 if line.startswith('# '):D.add_paragraph(line[2:],'Title')
 elif line.startswith('## '):
  heading=line[3:];p=D.add_paragraph(heading,'Heading 1')
  if heading.startswith(('7 ','参考','附录')):p.paragraph_format.page_break_before=True
 elif line.startswith('### '):D.add_paragraph(line[4:],'Heading 2')
 elif line.startswith('[TABLE '):table(line[7:-1])
 elif line.startswith('[EQ '):eq(line[4:-1])
 elif line.startswith('[FIG '):
  key,cap=line[5:-1].split('|',1);fig(key,cap)
 elif line.startswith('面向语言'):
  D.add_paragraph(line,'Subtitle');p=D.add_paragraph('文献核验日期  2026年10月15日');p.paragraph_format.space_after=Pt(12);p.runs[0].font.size=Pt(10)
 else:
  p=D.add_paragraph(line);p.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY
  if not line.startswith(('关键词','[1]','[2]','[3]','[4]','[5]','[6]','[7]')):p.paragraph_format.first_line_indent=Pt(22)
  if line.startswith(tuple(f'[{i}]' for i in range(1,8))):
   p.alignment=WD_ALIGN_PARAGRAPH.LEFT;p.paragraph_format.first_line_indent=Cm(-.65);p.paragraph_format.left_indent=Cm(.65);p.paragraph_format.line_spacing=1.15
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
output=R/'毫米波雷达人体活动感知计算研究综述.docx';D.save(output)
print(json.dumps({'file':str(output),'characters':len(text),'cjk_characters':len(re.findall(r'[\u4e00-\u9fff]',text)),'tables':len(D.tables),'figures':len(D.inline_shapes),'equations':len(EQ),'paragraphs':len(D.paragraphs)},ensure_ascii=False,indent=2))
