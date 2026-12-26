import sys
from PIL import Image
S=sys.argv[1]+'/';t=['ran-early','ran-mid','ran','came','paid','yours']
c=Image.new('RGB',(6*330,714))
for i,k in enumerate(t): c.paste(Image.open(S+f'phone-{k}.jpg').resize((330,714)),(i*330,0))
c.save(S+'phone.jpg',quality=90)
c=Image.new('RGB',(3*660,2*412))
for i,k in enumerate(t): c.paste(Image.open(S+f'desk-{k}.jpg').resize((660,412)),((i%3)*660,(i//3)*412))
c.save(S+'desk.jpg',quality=90)
