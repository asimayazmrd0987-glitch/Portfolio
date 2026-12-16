"""Optional PDF source. Requires Python 3 and ReportLab. The PDF is already built."""
from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

dest = Path(__file__).resolve().parents[1] / 'assets' / 'Asim-Ayaz-Resume.pdf'
pdf = Canvas(str(dest), pagesize=A4, pageCompression=1, invariant=1)
pdf.setTitle('Asim Ayaz | DevOps and Linux')
pdf.setAuthor('Asim Ayaz')
pdf.setSubject('Computer science, DevOps and software projects')
w, h = A4
left, right = 40, w - 40
ink, grey, orange = '#15191F', '#414955', '#B44012'
regular, bold = 'Helvetica', 'Helvetica-Bold'


def label(text, x, y, size=10.6, font=regular, color=ink, link=None, align='left'):
    width = pdf.stringWidth(text, font, size)
    if align == 'right':
        x -= width
    assert x + width <= right + .01, text
    pdf.setFillColor(HexColor(color))
    pdf.setFont(font, size)
    pdf.drawString(x, y, text)
    if link:
        pdf.linkURL(link, (x, y-2, x+width, y+size), relative=0, thickness=0)
    return x + width


def block(text, y, size=10.8, leading=14.8):
    for row in simpleSplit(text, regular, size, right-left):
        label(row, left, y, size, regular, grey)
        y -= leading
    return y


def heading(title, y):
    edge = label(title.upper(), left, y, 10.6, bold, orange)
    pdf.setLineWidth(.6)
    pdf.setStrokeColor(HexColor('#D5D9DF'))
    pdf.line(edge+12, y+3.6, right, y+3.6)
    return y-21


def entry(name, meta, desc, y, link=None):
    end = label(name, left, y, 12.3, bold)
    start = right - pdf.stringWidth(meta,regular,10.2)
    assert start > end + 8
    label(meta, right, y, 10.2, regular, orange if link else grey, link, 'right')
    return block(desc, y-17)-9


pdf.setFillColor(HexColor('#F46028'))
pdf.rect(left,h-38,30,4,fill=1,stroke=0)
label('Asim Ayaz',left,h-75,32,bold)
label('Mardan, Pakistan',right,h-70,11,regular,grey,align='right')
label('DevOps   /   Linux systems   /   Automation',left,h-97,13,bold,orange)
email='asimayazmrd0987@gmail.com'
github='https://github.com/asimayazmrd0987-glitch'
links=[(email,'mailto:'+email),('LinkedIn','https://linkedin.com/in/asim-ayaz0'),('GitHub',github),('portfolio-linux3.vercel.app','https://portfolio-linux3.vercel.app/')]
spacing=(right-left-sum(pdf.stringWidth(s,regular,10.4) for s,_ in links))/3
x=left
for index,(name,url) in enumerate(links):
    x=label(name,x,h-119,10.4,regular,ink,url)+spacing
    if index<3:
        label('|',x-spacing/2,h-119,10.4,regular,'#A1A8AF')

y=block('Computer science student at UET Mardan seeking a DevOps internship or junior engineering role. I build Linux tools, package applications with Docker and set up CI/CD pipelines with Jenkins.',h-148,11.4,15.5)
y=heading('Technical skills',y-12)
for area,tech in [
    ('Infrastructure','Linux (Fedora, Ubuntu), Docker, Compose, Nginx, SSH, Jenkins, Vercel'),
    ('Development','C, C++, Python, Bash, JavaScript, TypeScript, SQL, Git, GitHub'),
    ('Networking','TCP/IP, DNS, subnetting, VLANs, routing fundamentals, HTTP and HTTPS'),
    ('Cloud study','AWS Identity and Access Management, EC2 and S3')]:
    label(area,left,y,10.8,bold)
    label(tech,left+94,y,10.5,regular,grey)
    y-=16
y=heading('Selected projects',y-11)
for project in [
    ('MyShell','C++17 / Docker / Alpine',
     'Built a cross-platform shell with command history, a file logger and session statistics. Packaged it in a multi-stage Docker build to separate compilation from the runtime image.',github+'/Projects_in_CPP'),
    ('Web Linux','React / TypeScript / Vite',
     'Created an Ubuntu-style desktop in the browser with a window manager, simulated file system, terminal and more than 30 built-in apps. Implemented a boot sequence and keyboard window switching.', 'https://web-linux-delta.vercel.app/'),
    ('DevOps Dojo','JavaScript / Vercel',
     'Built browser tools to generate Dockerfiles and HTTP security headers, giving developers configuration files they can review and adapt to each deployment.', 'https://dev-ops-dojo.vercel.app/'),
    ('MathVerse','JavaScript / Canvas',
     'Developed 30 interactive labs for calculus, physics, linear algebra and algorithms. Added English and Urdu lessons, worked examples and an offline edition for classrooms.', 'https://mathverse-linux3.vercel.app/'),
    ('Kuwait Diagnostic Laboratory','Client website / Vercel',
     'Created a multi-step appointment form with a WhatsApp handoff. Diagnosed and corrected a content security policy issue in the deployment configuration.', 'https://kuwait-diagnostic-laboratory-websit.vercel.app/')]:
    name,tech,description,url=project
    y=entry(name,tech,description,y,url)

y=heading('Team experience',y-2)
y=entry('Student Management System  /  Team lead','2026 - Present',
        'Coordinate tasks and code integration for a C++ student records system at UET Mardan. Applied object-oriented design and file handling, and presented the team’s progress to faculty.',y)
label('Internships',left,y,12.3,bold)
y=block('GOA Tek (data mining) and AlgoHub Software House.',y-17)-10
y=heading('Education and training',y-2)
y=entry('BSc Computer Science','2024 - Present',
        'University of Engineering & Technology Mardan, Pakistan. Earned a 3.72 GPA and placed third in the class in the second semester.',y)
y=block('System administration certification from Metapi. Studied CCNA networking fundamentals.',y)
assert y > 13, f'Page overflow at {y}'
pdf.showPage()
pdf.save()
print('Saved',dest.name,'with bottom clearance of',round(y+14),'points')

