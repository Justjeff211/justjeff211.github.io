"""Propagate the earned credential list and counts from certifications.html."""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
file = root/'certifications.html'
source = file.read_text()
marker = '<div class="cert-timeline">'
timeline = source.split(marker,1)[1].split('</section>',1)[0]
total = timeline.count('class="cert-t-row ')
count = timeline.count('class="cert-classification professional"')
assert total >= count > 0 and timeline.count('class="cert-t-verify"') == total
source = re.sub(r'\d+ professional certifications,', f'{count} professional certifications,',source)
file.write_text(source)
home = root/'index.html'
text = home.read_text()
left, right = text.split(marker,1)
text = left + marker + timeline + '<a class="more" href="certifications.html">' + right.split('href="certifications.html">',1)[1]
text = re.sub(r'\d+ professional certifications · \d+ earned credentials',f'{count} professional certifications · {total} earned credentials',text)
text = re.sub(r'data-count-to="\d+">\d+</b>Professional certifications',f'data-count-to="{count}">{count}</b>Professional certifications',text)
home.write_text(text)
