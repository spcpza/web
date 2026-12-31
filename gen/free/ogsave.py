# python3 gen/free/ogsave.py <in> <out.jpg>: the link picture, saved the way og-story.jpg is (X shows that one):
# plain sRGB with no colour profile inside, progressive, under 200 KB
import io, os, sys
from PIL import Image, ImageCms
im = Image.open(sys.argv[1]); icc = im.info.get('icc_profile'); im = im.convert('RGB')
if icc: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'))
im.info.clear()
for q in range(90, 60, -2):
    im.save(sys.argv[2], 'JPEG', quality=q, progressive=True, optimize=True, subsampling=2)
    if os.path.getsize(sys.argv[2]) < 200000: break
print(sys.argv[2], im.size, 'quality', q, os.path.getsize(sys.argv[2]), 'bytes')
