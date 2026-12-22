"""Optional one-page resume generator. Requires reportlab."""
import os
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
pdf=Canvas('src/assets/Asim-Ayaz-Resume.pdf',pagesize=A4)
pdf.setTitle('Asim Ayaz | DevOps and Cloud Engineering')
pdf.setAuthor('Asim Ayaz')
base=os.getenv('SITE_URL','https://portfolio-linux3.vercel.app').rstrip('/')
git='https://github.com/asimayazmrd0987-glitch'
left,right=40,555
ink='#162032'
accent='#AA3D16'
muted='#3B485B'
def text(x,y,v,size=10.5,bold=False,color=ink,url=None):
    font='Helvetica-Bold' if bold else 'Helvetica'
    pdf.setFillColor(HexColor(color));pdf.setFont(font,size)
    w=pdf.stringWidth(v,font,size)
    assert x+w<right+3 and y>23,(x,y,v)
    pdf.drawString(x,y,v)
    if url:pdf.linkURL(url,(x,y-2,x+w,y+size),relative=0,thickness=0)
def row(y,heading,details):
    text(left,y,heading,10.5,True);text(157,y,details,10.5,False,muted)
def divider(y,title):
    text(left,y,title,10.5,True,accent)
    pdf.setStrokeColor(HexColor('#D9DDE2'));pdf.line(left,y-6,right,y-6)
def paragraph(y,value):
    for line in simpleSplit(value,'Helvetica',10.5,right-left):
        text(left,y,line,10.5,False,muted);y-=14
    return y
text(left,783,'Asim Ayaz',29,True)
text(467,788,'Mardan, Pakistan',10.5,False,muted)
text(left,759,'DevOps & Cloud Engineering',14,True,accent)
for x,label,url in [(40,'asimayazmrd0987@gmail.com','mailto:asimayazmrd0987@gmail.com'),(220,'LinkedIn','https://linkedin.com/in/asim-ayaz0'),(301,'GitHub',git),(375,'Portfolio & case studies',base+'/')]:
    text(x,737,label,10.5,True,ink,url)
paragraph(709,'Computer science student at UET Mardan seeking a DevOps internship or junior engineering role. I build Linux tools, package applications with Docker and automate tests and builds.')
divider(657,'TECHNICAL SKILLS')
row(631,'Infrastructure','Linux (Fedora, Ubuntu), Docker, Compose, Kubernetes, Nginx, SSH')
row(612,'Automation','Git, GitHub Actions, Jenkins, Bash, Vercel')
row(593,'Development','C, C++, Python, JavaScript, TypeScript, SQL')
row(574,'Networking','TCP/IP, DNS, HTTP, subnetting, VLANs, routing fundamentals')
row(555,'Currently learning','AWS IAM, EC2 and S3')
divider(523,'SELECTED PROJECTS')
y=496
for title,slug,description in [
('QuoteVault  /  Flask, PostgreSQL, Docker Compose','quotevault','Containerized a quote board behind Nginx. Added persistent database storage and separate health and readiness endpoints. Configured the app container to run as a non-root user.'),
('K8s Cafe  /  Kubernetes, Nginx, Redis','cafe','Defined frontend and backend deployments, Services and health probes. Configured a horizontal autoscaler with a two-to-five replica range for the frontend.'),
('MyShell  /  C++17, Docker, Alpine','shell','Built a command interpreter with history, session statistics and file logging. Used a multi-stage Docker build to separate compilation tools from the runtime.'),
('Synapse  /  Jenkins, Docker Compose','synapse','Defined a three-service environment and wrote pipeline stages for building images, running backend tests and pushing images to a registry.'),
('Kuwait Diagnostic Laboratory  /  JavaScript, Vercel','lab','Built a multi-step appointment form with a WhatsApp handoff. Diagnosed and corrected a content security policy issue in the deployment configuration.')]:
    text(left,y,title,11,True);text(495,y,'Case study',10,True,accent,base+'/projects/'+slug+'/')
    y=paragraph(y-16,description)-15
divider(y-2,'EXPERIENCE')
text(left,y-26,'Team lead, Student Management System  /  UET Mardan',11,True)
text(474,y-26,'2026 - Present',10,False,muted)
y=paragraph(y-43,'Coordinate C++ module integration and present team progress to faculty. Applied object-oriented design and file handling to student records.')-7
text(left,y,'Internships',10.5,True);text(115,y,'GOA Tek (data mining) and AlgoHub Software House.',10.5,False,muted)
divider(y-31,'EDUCATION & TRAINING')
text(left,y-56,'BSc Computer Science  /  UET Mardan, Pakistan',11,True)
text(474,y-56,'2024 - Present',10,False,muted)
paragraph(y-73,'Earned a 3.72 GPA and placed third in my class in the second semester. System administration certification from Metapi. Studied CCNA networking fundamentals.')
pdf.showPage();pdf.save()
