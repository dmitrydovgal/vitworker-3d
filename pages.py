"""Makes the pages of the services, About us, the blog, Contact, the certificates, Career, the job offers and the articles (texts/*.md) out of the texts below and the header, contacts and footer of index.html.
Run after a change here or in index.html:  python pages.py"""
import re, pathlib
HERE = pathlib.Path(__file__).parent
MAIN = (HERE / 'index.html').read_text(encoding='utf-8')
VER = re.search(r'style\.css\?v=(\d+)', MAIN).group(1)
cut = lambda a, b: MAIN[MAIN.index(a):MAIN.index(b)]
UPLOADS = 'https://vitworker.com/wp-content/uploads/'
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M12.5 4.5L20 12l-7.5 7.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
ORDER = [('steel-structures.html', 'Steel structures'), ('welding-services.html', 'Welding services'), ('outsourcing.html', 'Process outsourcing'), ('assembly-disassembly.html', 'Assembly and disassembly')]

def links(html):                       # anchors of the main page seen from another page
    to = lambda m: 'href="#order"' if m[1] == 'order' else 'href="index.html"' if m[1] == 'flight' else f'href="index.html#{m[1]}"'
    return re.sub(r'href="#(\w+)"', to, html)

def page(file, title, about, topic, ask, tab, body, script, nxt=None, label='Next service', who=''):
    if not nxt: nxt = ORDER[([f for f, _ in ORDER].index(file) + 1) % 4]
    head = links(cut('<header>', '<div id="captions">')).replace(f'<a href="{file}"', f'<a href="{file}" aria-current="page"')
    order = links(cut('<section id="order"', '<footer id="end">')).replace('It’s worth being with us', ask).replace('<input name="topic">', f'<input name="topic" value="{topic}">').replace('class="paper"', f'class="paper" style="--tab:{tab}"')
    if who: order = re.sub(r'<ul class="people">.*?</ul>', lambda m: who, order, flags=re.S)
    foot = links(cut('<footer id="end">', '</main>')); icons = cut('<svg width="0"', '<dialog')
    html = f'''<!doctype html>
<html lang="en">
<head>
<!-- made by pages.py -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>{title} | Vitworker</title>
<meta name="description" content="{about}">
<link rel="preload" href="assets/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" type="image/svg+xml" href="assets/icon.svg">
<link rel="stylesheet" href="style.css?v={VER}">
<link rel="stylesheet" href="service.css?v={VER}">
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"}}}}</script>
</head>
<body class="svc">
{head}
<main>
{body.strip()}
  {order.strip()}
  <a class="next" href="{nxt[0]}"><span>{label}</span><strong>{nxt[1]}{ARROW}</strong></a>
  {foot.strip()}
</main>
{icons.strip()}
<script type="module" src="page.js?v={VER}"></script>
<script type="module" src="header.js?v={VER}"></script>
<script type="module" src="ending.js?v={VER}"></script>
<script type="module" src="{script}?v={VER}"></script>
</body>
</html>
'''
    html = re.sub(r'href="index\.html#(i-\w+)"', r'href="#\1"', html)
    (HERE / file).write_text(html, encoding='utf-8', newline='\n'); print(file, len(html))

def hero(id, h1, text, acts='', tone='white', extra='', long=False):
    return f'''  <section id="{id}" class="top {tone}{' long' if long else ''}">
    <canvas aria-hidden="true"></canvas>
    <div class="say"><h1 data-type="scroll">{h1}</h1><div><p>{text}</p>{extra}{f'<div class="acts">{acts}</div>' if acts else ''}</div></div>
  </section>
'''
def lead(h2, text, tone='white', id=''):
    return f'''  <section class="lead {tone}"{f' id="{id}"' if id else ''}><h2 class="big" data-type>{h2}</h2><div><p>{text}</p></div></section>
'''
def story(id, steps, before='', attr=''):
    ticks = ''.join(f'<li style="--i:{i}"></li>' for i in range(len(steps)))
    return f'''  <section id="{id}" class="story white"{attr}>
    <div class="hold"><canvas aria-hidden="true"></canvas>{before}<ul class="ticks" aria-hidden="true">{ticks}</ul></div>
    <div class="list">
      {(chr(10) + '      ').join(f'<article>{s}</article>' for s in steps)}
    </div>
  </section>
'''
def rng(h2, items):
    tabs = ''.join(f'<button type="button" role="tab" id="t{i}" aria-controls="n{i}" aria-selected="{str(not i).lower()}" tabindex="{0 if not i else -1}">{a}</button>' for i, (a, _) in enumerate(items))
    notes = ''.join(f'<p role="tabpanel" id="n{i}" aria-labelledby="t{i}"{"" if i else " class=on"}>{b}</p>' for i, (_, b) in enumerate(items))
    return f'''  <section id="range" class="range night"><canvas aria-hidden="true"></canvas><h2>{h2}</h2><div class="names" role="tablist" aria-orientation="vertical">{tabs}</div><div class="notes">{notes}</div></section>
'''
def cells(items, cols=3): return f'<ul class="cells" style="--cols:{cols}">' + ''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in items) + '</ul>'
def norms(items): return '<ul class="norms">' + ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in items) + '</ul>'
def three(id, h2, items, tone='blue'):
    return f'''  <section id="{id}" class="three {tone}" data-run><h2 class="big" data-type>{h2}</h2><ol>''' + ''.join(f'<li style="--i:{i}">{x[2] if len(x) > 2 else ""}<h3>{x[0]}</h3><p>{x[1]}</p></li>' for i, x in enumerate(items)) + '</ol></section>\n'
def wide(img, alt, h2, text, focus='50% 50%'):
    return f'''  <section class="film" data-run="pin" style="--focus:{focus}"><div class="pin"><div class="photo-in"><img src="assets/services/{img}.webp" alt="{alt}" loading="lazy" decoding="async"></div><div class="over"><h2 class="big" data-type>{h2}</h2><p>{text}</p></div></div></section>
'''
def fold(title, scope, work, result): return f'<details name="case"><summary>{title}</summary><div class="in"><div><h4>Scope of work</h4>{scope}</div><div><h4>Challenges and solutions</h4>{work}</div><div><h4>Final result</h4>{result}</div></div></details>'
def pdf(path, text='Offer in PDF'): return f'<a class="go-to plain" href="{UPLOADS}{path}">{text}</a>'
ASK = '<a class="go-to" href="#order">Discuss your project</a>'

# ---------------------------------------------------------------- steel structures
page('steel-structures.html', 'Steel structures', 'Design, manufacture, corrosion protection, transport and assembly of steel structures. Vitworker, Bydgoszcz, Poland.', 'Steel structures', 'Tell us what you are building', '#1a5fb8',
  hero('steel-hero', 'Steel structures', 'We design and make steel structures and see each project through, from the concept to the finished assembly.', ASK + pdf('2025/05/Nowa-oferta-handlowa-konstrukcje-stalowe-ENG-1.pdf'))
  + lead('From concept to realization', 'One contractor for the whole way: material, cutting, welding, protection against corrosion, transport and assembly.', id='process')
  + story('way', [
    '<h3>Drawing</h3><p>We design the structure ourselves or weld it from the documentation you provide.</p>',
    '<h3>Material</h3><p>We take care of procurement. The structure can be made of carbon steel, stainless steel or aluminium.</p>',
    '<h3>Cutting and welding</h3><p>Certified welders work to EN ISO 5817. Besides standard elements, we join parts of large dimensions.</p>',
    '<h3>Corrosion protection</h3><p>Every structure gets protection that shields the steel from the outside world and gives it a clean finish.</p>',
    '<h3>Transport</h3><p>We deliver across Europe and choose the vehicle by the weight and size of the structure.</p>',
    '<h3>Assembly</h3><p>Our fitters put the structure up on your site, so you receive it ready to use.</p>'])
  + rng('What we make', [('Light structures', 'Ladders, shelves and other small elements. We are open to small orders as well as large ones.'), ('Skeletal structures', 'Columns and beams that carry floors, platforms and equipment.'), ('Stairs and balustrades', 'Flights, landings and railings for halls, platforms and buildings.'), ('Industrial structures', 'Advanced structures for industrial plants, with their walkways and supports.'), ('Steel halls', 'Production and warehouse halls, made in our plant and assembled on your site.'), ('Industrial chutes', 'Hoppers and chutes welded into their own steel frames.'), ('Construction steel', 'Structural steel for building projects, made to the design documentation.')])
  + '''  <section class="haul" id="transport"><h2 class="big" data-type>Safe on the road</h2>
    <figure><img src="assets/services/transport.webp" alt="Large cylindrical steel structure on a low-bed trailer" width="1880" height="1269" loading="lazy" decoding="async">
      <ul class="spots" data-one>
        <li class="on" style="--x:17%;--y:72%"><button type="button" aria-expanded="true" aria-label="Stabilizers"></button><div><h3>Stabilizers</h3><p>Straps, chains, ropes and blocks keep the structure from shifting on the way.</p></div></li>
        <li style="--x:52%;--y:47%"><button type="button" aria-expanded="false" aria-label="Edge protection"></button><div><h3>Edge protection</h3><p>Sharp edges and parts that damage easily can get plastic or rubber guards.</p></div></li>
        <li class="flip" style="--x:78%;--y:74%"><button type="button" aria-expanded="false" aria-label="The right vehicle"></button><div><h3>The right vehicle</h3><p>Larger structures travel on a low-bed trailer, which makes loading and unloading easier.</p></div></li>
      </ul></figure></section>
'''
  + lead('Three metals, many industries', 'Steel is durable, quick to assemble, flexible in design and recyclable. That is why it suits halls, warehouses and industrial buildings alike.', id='materials')
  + '''  <section class="sheets white"><ul class="shine" data-one>
      <li class="carbon on"><h3>Carbon steel</h3><p>The usual choice for halls, frames and platforms, with protection against corrosion on top.</p></li>
      <li class="stainless"><h3>Stainless steel</h3><p>For places where the surface has to resist moisture and aggressive substances.</p></li>
      <li class="alu"><h3>Aluminium</h3><p>For structures that have to stay light.</p></li></ul></section>
  <section class="white"><ul class="stamp" data-run><li style="--i:0">Construction</li><li style="--i:1">Railway</li><li style="--i:2">Agricultural machinery</li><li style="--i:3">Energy</li></ul></section>
  <section class="proof blue" id="quality"><h2 class="big" data-type>Quality on paper and in steel</h2><div class="two"><div><p>Our supervisors hold IWE and EWE qualifications, and our specialists test the welds without damaging them.</p>
    <ul class="tests"><li><b>VT</b> visual</li><li><b>MT</b> magnetic particle</li><li><b>PT</b> penetrant</li><li><b>UT</b> ultrasonic</li><li><b>RT</b> radiographic</li></ul><div class="acts"><a class="go-to light" href="certificates.html">See the certificates</a></div></div>'''
  + norms([('PN-EN ISO 3834-2', 'Quality requirements for fusion welding'), ('EN 1090-1', 'Conformity of structural steel components'), ('PN-EN 15085-2', 'Welding of railway vehicles and their parts'), ('PN-EN ISO 9001', 'Quality management')]) + '</div></section>\n', 'page-steel.js')

# ---------------------------------------------------------------- welding
CODES = [('111', 'MMA', 'Coated electrode'), ('114', 'FCAW without gas', 'Self-shielded flux-cored wire'), ('131', 'MIG', 'Solid wire in inert gas'), ('135', 'MAG', 'Solid wire in active gas'), ('136', 'FCAW with gas', 'Flux-cored wire in active gas'), ('138', 'MAG, metal-cored', 'Metal-cored wire in active gas'), ('141', 'TIG', 'Tungsten electrode in inert gas')]
METALS = [('Carbon and structural steel', 'projects/frame', 'Steel frame in the Vitworker hall'), ('Boiler and wear-resistant steel', 'projects/cylinder', 'Cylindrical welded steel structure'), ('Stainless and acid‑resistant steel', 'projects/hood', 'Welded stainless steel housing'), ('Aluminium and other metals', 'services/torch', 'Welder at work')]
page('welding-services.html', 'Welding services', 'MAG, TIG, MMA, FCAW and submerged arc welding of steel, stainless steel and aluminium, in our plant and at your site.', 'Welding services', 'Give us something to weld', '#1a5fb8',
  hero('weld-hero', 'Welding services', 'Carbon steel, stainless steel and aluminium, welded by certified people to PN-EN ISO 5817. In our plant or at your site.', '<a class="go-to" href="#order">Order welding</a><a class="go-to plain" href="#mobile">Mobile welding</a>', 'night')
  + lead('Five ways to join metal', 'We choose the method by the material, its thickness and the place of work. Here is what happens under the mask.', id='technologies')
  + story('methods', [
    '<h3>MAG</h3><p>A wire is fed into the arc without a pause, and active gas shields the weld. The gas helps heat go deeper and keeps the arc stable.</p><small>For carbon and low-alloy steel: structures, vehicles, machinery.</small>',
    '<h3>TIG</h3><p>The arc burns from a tungsten electrode that does not melt. It gives a clean, precise seam and asks a lot of the welder.</p><small>For steel, stainless steel, aluminium and titanium, for example in food equipment.</small>',
    '<h3>MMA</h3><p>The coating of the electrode turns into gas and slag, which protect the seam. No gas cylinder is needed, so the kit is easy to carry.</p><small>For outdoor work, assembly, maintenance and repairs.</small>',
    '<h3>FCAW</h3><p>The wire is filled with flux. It works with shielding gas or without it, so wind is less of a problem.</p><small>For thicker material, heavy equipment and steel structures.</small>',
    '<h3>SAW</h3><p>The arc burns under a layer of granular flux. The process is almost fully automated and gives off very little ultraviolet light.</p><small>For thick plates, bridges, ships, pressure vessels and pipes.</small>'])
  + lead('Seven process numbers', 'This is how the methods our welders work with are marked in documentation.', id='numbers')
  + '  <section class="codes white"><ul data-one>' + ''.join(f'<li{" class=on" if c == "135" else ""}><b>{c}</b><div><h3>{a}</h3><p>{b}</p></div></li>' for c, a, b in CODES) + '</ul></section>\n'
  + lead('What we weld', 'From small details to large structures for energy, mining, agriculture and railway.', 'white close', 'metals')
  + '  <section class="rows white"><ul data-one>' + ''.join(f'<li{" class=on" if i == 0 else ""}><h3>{a}</h3><div class="shut"><img src="assets/{im}.webp" alt="{alt}" loading="lazy" decoding="async"></div></li>' for i, (a, im, alt) in enumerate(METALS)) + '</ul></section>\n'
  + wide('sparks', 'Two workers grinding a steel sheet, sparks flying across the hall', 'In our hall or in yours', 'If the structure cannot come to us, our team comes to the structure.', '58% 50%')
  + '  <section class="why night" id="mobile"><h2 class="big" data-type>Mobile welding</h2>'
  + cells([('Steel structures', 'We assemble and weld load-bearing structures, shelters, production halls and warehouses.'), ('Aluminium machinery', 'We install machines on production lines and connect equipment that needs precise joints.'), ('Repairs and modifications', 'We repair damaged elements and make changes on request, with as little downtime as possible.'), ('Special jobs', 'We take on unusual projects that need particular skills or advanced techniques.')], 4)
  + '<div class="folds"><details name="case" open><summary>What the team brings</summary><div class="in"><div><h4>Its own equipment</h4>Tools, machines and protective gear come with the team, so you do not need outside resources.</div><div><h4>A flexible schedule</h4>We fit in with your work plan and respond to changes along the way.</div><div><h4>Safe work</h4>The work follows the applicable standards and strict safety rules.</div></div></details>'
  + fold('Pipelines for a food production plant', 'Stainless steel main and branch lines, assembled and welded. Manifolds and tanks connected, new machines joined to the working line.', 'Whole lines were built from isometric drawings. We used TIG welding, which keeps the joints strong and neat.', 'A production line ready for use, with better use of the space in the hall.')
  + fold('Access platforms with railings', 'Steel platforms and safety railings, designed, made and fitted to the layout of a production plant.', 'Space was tight and machines stood close by. With MIG welding and precise assembly, the plant kept working.', 'Solid modular platforms that can be extended later, and a safer way between production zones.')
  + '</div></section>\n'
  + three('price', 'What the price depends on', [('The project', 'Its type and how complex it is.'), ('The material', 'What we weld and what we use to weld it.'), ('The time', 'How many hours of work it takes. We agree the scope and the estimate with you before we start.')]), 'page-weld.js')

# ---------------------------------------------------------------- outsourcing
FLAGS = [('philippines', 'Philippines'), ('ukraine', 'Ukraine'), ('azerbaijan', 'Azerbaijan'), ('belarus', 'Belarus'), ('colombia', 'Colombia'), ('india', 'India')]
STEPS = [('We talk', 'You tell us how many people you need and what they should be able to do.'), ('We look closer', 'We meet and go through the details and formalities.'), ('Quote within 24 hours', 'You receive an initial quote and an offer to arrange a meeting.'), ('We sign', 'The contract is signed on the terms we agreed.'), ('Work begins', 'People start working directly at your plant.')]
PAPERS = [('Medical and safety certificate', 'An occupational medicine physician confirms that the person is fit for the job.', 0), ('Work permit', 'The official document that lets a foreign citizen work legally.', 34), ('Legal residence', 'A visa, a residence card or another valid document for staying in Poland.', 68), ('A place to live', 'A company apartment, or help with finding housing close to work.', 34), ('A way to work', 'We organise the commute. Depending on the address, it can be a company car.', 14)]
page('outsourcing.html', 'Process outsourcing', 'Welders, fitters, locksmiths, painters, CNC operators and production workers for your plant, with their documents in order.', 'Employee outsourcing', 'Tell us who you need', '#030404',
  hero('crew-hero', 'Process outsourcing', 'Skilled people who join your team ready to work. We handle recruitment, documents, housing and the way to work.', '<a class="go-to" href="#order">Find people</a>' + pdf('2025/06/Nowa-oferta-handlowa-outsourcing-ENG-1.pdf'))
  + lead('Six trades for your plant', 'We have our own production plant in Bydgoszcz, so we know what these jobs ask of a person.', id='professions')
  + story('trades', [
    '<h3>Welder</h3><p>Works with the method you need: 111, 114, 131, 135, 136, 138 or 141.</p>',
    '<h3>Fitter</h3><p>Assembles metal structures, machines and equipment in various branches of industry.</p>',
    '<h3>Locksmith</h3><p>Processes metal, repairs and maintains machines, and works with a wide range of materials.</p>',
    '<h3>Industrial painter</h3><p>Paints by spray and by hand and leaves a coating that is even and lasts.</p>',
    '<h3>CNC operator</h3><p>Runs milling machines, lathes and other numerically controlled machines on precise jobs.</p>',
    '<h3>Production worker</h3><p>Works on the line: assembly, packing, quality control and machine operation.</p>'])
  + '  <section class="steps blue" id="start" data-run="pin"><div class="pin"><h2 class="big" data-type>From a call to the first shift</h2><ol>' + ''.join(f'<li style="--i:{i}"><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(STEPS)) + '</ol></div></section>\n'
  + lead('Their papers are in order', 'You do not have to deal with the formalities. This is what our people come with.', id='documents')
  + '  <section class="papers white" data-run><ul data-one>' + ''.join(f'<li{" class=on" if i == 0 else ""} style="--i:{i};--drop:{d}px"><div><h3>{a}</h3><p>{b}</p></div></li>' for i, (a, b, d) in enumerate(PAPERS)) + '</ul></section>\n'
  + '  <section class="origin white"><p>Our people come from ' + ' '.join(f'<span><img src="assets/services/{f}.webp" alt="" width="184" height="128" loading="lazy" decoding="async">{n}{"," if i < 4 else " and" if i == 4 else "."}</span>' for i, (f, n) in enumerate(FLAGS)) + '</p></section>\n'
  + '  <section class="why night" id="why"><h2 class="big" data-type>Why companies stay with us</h2>'
  + cells([('Experience', 'We have helped many companies from various sectors find suitable people.'), ('Any number', 'We are ready to recruit as many people with the right qualifications as you need.'), ('Quick replacement', 'If someone falls ill, we send a suitable replacement.'), ('Legal employment', 'We hold a certificate that allows us to provide employment in Poland.'), ('Formalities on us', 'We prepare the documents for you, which saves your team time.'), ('Long-term visas', 'Our people are authorised to work and stay for the long term.')])
  + '<div class="folds"><details name="q" open><summary>What if a person does not fit?</summary><div class="in one">If someone does not have the skills you expected, we find another person for the same position.</div></details><details name="q"><summary>Can they work legally?</summary><div class="in one">Yes. Our people have all the documents they need, such as a visa or a residence card.</div></details><details name="q"><summary>Who has worked with you?</summary><div class="in one">More than 40 companies have trusted us with outsourcing.</div></details></div></section>\n', 'page-crew.js')

# ---------------------------------------------------------------- assembly and disassembly
FRAME = '<path d="M60 190V60M200 190V60M340 190V60"/>'
svg = lambda x: f'<svg viewBox="0 0 400 200" aria-hidden="true"><path class="soft" d="M20 190H380"/>{x}</svg>'
both = lambda h, up, h2, down: f'<div class="up"><h3>{h}</h3><p>{up}</p></div><div class="down"><h3>{h2}</h3><p>{down}</p></div>'
job = lambda im, alt, h, a, b, c, on='': f'<li{on}><img src="assets/{im}.webp" alt="{alt}" loading="lazy" decoding="async"><div class="tell"><h3>{h}</h3><dl><div><dt>Scope of work</dt><dd>{a}</dd><dt>Challenges and solutions</dt><dd>{b}</dd><dt>Final result</dt><dd>{c}</dd></div></dl></div></li>'
page('assembly-disassembly.html', 'Assembly and disassembly', 'Assembly and dismantling of steel structures across Europe, with our own fitters and equipment.', 'Assembly and disassembly', 'Tell us what goes up or comes down', '#030404',
  hero('site-hero', 'Assembly and disassembly', 'We put steel structures up and take them down across Europe, as the general contractor or as a subcontractor.', '', extra='<div class="lever"><div><label for="lever">Drag to build or take apart</label><output for="lever">Taken apart</output></div><input id="lever" type="range" min="0" max="100" value="0"></div>', long=True)
  + lead('Five stages, either way', 'From the first visit to the final documents. Switch the direction and follow the same site.', id='process')
  + story('stages', [
    both('Planning', 'We study the documentation, visit the site and agree the scope, the deadlines and the safety plan.', 'Site survey', 'We check the condition of the structure, how it was built and what stands around it, then choose the method.'),
    both('Preparing the site', 'We bring in the elements, check that nothing is missing, mark out safety zones and set up scaffolding where it is needed.', 'Preparing the site', 'We make sure the structure is cut off from utilities, fence the area and order containers for scrap.'),
    both('Assembly', 'Cranes set columns, girders and beams in place. We level them and join them with bolts or welds, checking every connection.', 'Dismantling', 'We go in reverse: cladding and auxiliary elements first, the main load-bearing ones last. Each piece is lowered safely.'),
    both('Inspection', 'We check stability and connections, make adjustments and prepare the structure for cladding and systems.', 'Sorting', 'Elements for reuse are marked and protected. Steel waste is set aside for the scrap yard, and the area is cleared.'),
    both('Handover', 'We go through the technical acceptance with you and hand over reports, material certificates and welding documents.', 'Handover', 'You receive documents that confirm the dismantling, and a clean site ready for what comes next.')],
    '<fieldset class="way"><legend class="sr">Direction of work</legend><label><input type="radio" name="way" value="up" checked><span>Assembly</span></label><label><input type="radio" name="way" value="down"><span>Disassembly</span></label></fieldset>', ' data-way="up"')
  + rng('What lifts the steel', [('Mobile cranes', 'They come to the site, set the heavy elements in place and move on.'), ('Tower cranes', 'For tall structures and large sites, where loads travel far and high.'), ('Basket lifts', 'They take our fitters up to the joints. The fitters are certified for work at height.'), ('Telescopic handlers', 'They carry beams around the site and lift them where a crane has no room.')])
  + three('dismantling', 'Three ways to take a structure down', [
    ('Piece by piece', 'With cranes: elements are unbolted and lowered one after another.', svg(FRAME + '<path class="up1" d="M60 60H200"/><path class="up2" d="M200 60H340"/><path d="M60 125H340"/>')),
    ('Cut into sections', 'Special equipment divides the structure into parts that are easy to remove.', svg('<g class="l"><path d="M60 190V60H195M60 125H195"/></g><g class="r"><path d="M340 190V60H205M340 125H205"/></g><path class="soft" d="M200 40V175" stroke-dasharray="6 7"/>')),
    ('Whole segments', 'In some cases entire segments are removed in a controlled way.', svg('<path d="M60 190V60H200V190M60 125H200"/><g class="out"><path d="M212 190V60H340V190M212 125H340M212 125L340 60"/></g>'))])
  + lead('Done on site', 'Three jobs in working plants, where production could not simply stop.', id='portfolio')
  + '  <section class="jobs white"><ul data-one>'
  + job('projects/mezzanine', 'Steel mezzanine structure in a warehouse hall', 'Production hall mezzanine extension', 'Design of a larger mezzanine, preparation of all elements in our workshop and assembly in the client’s hall.', 'The new part had to fit the existing hall. We analysed stability in detail, used MIG welding and worked with the client’s engineers.', 'A stable floor with more usable area for machines and materials.', ' class="on"')
  + job('projects/sewage', 'Sewage pipeline and valves in a plant', 'Sewage pipeline installation', 'Planning the route, assembling the steel pipeline with its supports and connecting it to the plant’s system.', 'The plant kept running. The schedule followed its production cycle, and prefabricated elements shortened the work on site.', 'A sealed, durable wastewater system made for long-term use.')
  + job('services/silos', 'Row of tall tanks beside an industrial building', 'Connecting tanks to the plant’s system', 'Process pipelines with valves and supports, assembly of pumps, heat exchangers and sensors, and pressure tests.', 'New connections joined a complex installation that was already in use, often in confined spaces.', 'The tanks became part of the plant’s working system.')
  + '</ul></section>\n  <section class="why night" id="why"><h2 class="big" data-type>Why choose our team</h2>'
  + cells([('Experience', 'We have assembled and dismantled structures for industry, energy and construction.'), ('Qualified people', 'Fitters, certified welders and machine operators with UDT licences, trained regularly.'), ('Our own equipment', 'We bring our own welding equipment and logistics, so we can react quickly.'), ('Quality and safety', 'We meet PN-EN 1090-2, execution class EXC4, and prepare a safety plan before the work starts.'), ('On time', 'We keep to the schedule and keep you informed about progress.'), ('All of Europe', 'Our mobile team reaches large cities and remote sites with the right equipment.')])
  + '</section>\n', 'page-site.js')

# ---------------------------------------------------------------- about us
year = lambda y, items: f'<h3>{y}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'
TEAM = [('agata', 'Agata Saganowska', 'Chief Operating Officer', 'agata.saganowska', 'agata-saganowska-682799240'), ('kamil', 'Kamil Cieślar', 'Technical Director', 'kamil.cieslar', 'kamil-cieślar-354038117'), ('illia', 'Illia Smoliarov', 'Chairman', 'illia.smoliarov', 'illia-smoliarov-378211275'), ('vitali', 'Vitali Kutsyi', 'Founder', 'vitali.kutsyi', '')]
def member(i, img, name, post, mail, link):
    more = f'<a href="https://www.linkedin.com/in/{link}/">LinkedIn</a>' if link else ''
    return f'<li{"" if i else " class=on"}><img src="assets/about/{img}.webp" alt="{name}" loading="lazy" decoding="async"><div><h3>{name}</h3><p>{post}</p><span><a href="mailto:{mail}@vitworker.com">{mail}<wbr>@vitworker.com</a>{more}</span></div></li>'
page('about.html', 'About us', 'Vitworker has worked with steel in Bydgoszcz since 2016: more than 200 people, two production halls and up to 200 tons of steel a month.', '', 'Come and talk to us', '#fff',
  hero('about-hero', 'About us', 'We create with passion and shape with precision. Since 2016 we have grown to more than 200 people and two production halls.', '<a class="go-to" href="#team">Meet the team</a><a class="go-to plain" href="#range">See the halls</a>')
  + lead('How we grew', 'Our top priority is growth, at home and across Europe. One floor tile here is 20 m² of a hall, and one beam is a ton of steel a month.', id='milestones')
  + story('history', [
    year('2016', ['The company opens and takes its first steps.']),
    year('2020', ['We open a production hall of <b>600 m²</b>.']),
    year('2021', ['Production reaches <b>50 tons</b> a month.', 'We are certified to PN‑EN 1090‑2 in class EXC2 and to PN‑EN ISO 3834‑2.']),
    year('2022', ['We move to a new workshop of <b>2,000 m²</b>.', 'Production reaches <b>100 tons</b> a month.', 'We are certified to weld railway vehicles and their parts, PN‑EN 15085‑2.']),
    year('2023', ['A separate hall for stainless steel brings us to <b>2,800 m²</b>.', 'Production reaches <b>200 tons</b> a month.', 'Our execution class rises to EXC4.', 'PRS recognises us for building and repairing containers.', 'We introduce quality management to PN‑EN ISO 9001:2015.'])])
  + wide('team', 'Nine members of the Vitworker team in front of the company sign', 'More than 200 people', 'Some of us you will meet in the hall, some at the drawing board, and some will answer your first call.', '50% 40%').replace('assets/services/', 'assets/about/')
  + lead('Get to know our team', 'We are happy to answer questions about quotes or about starting work with us.', id='team')
  + '  <section class="crew white"><ul data-one>' + ''.join(member(i, *m) for i, m in enumerate(TEAM)) + '</ul></section>\n'
  + rng('Our halls', [('First hall, 2,000 m²', 'The whole space is set up for welding carbon steel. There is room to store material and to assemble large structures.'), ('A 13-ton crane', 'The overhead crane in the first hall moves very heavy elements, which makes the work faster and safer.'), ('Second hall, 800 m²', 'A smaller hall for precise work. Stainless steel products are made here, with tools chosen for this material.'), ('Two 5-ton cranes', 'In the second hall two cranes handle the elements and keep production moving without a break.')]),
  'page-about.js', ORDER[0], 'What we do')

# ---------------------------------------------------------------- blog
SITE = 'https://vitworker.com/'
POSTS = re.search(r'<div class="posts">.*?</a>\s*</div>', MAIN, re.S)[0]          # the two English articles, the same cards as on the main page
READS = [('assembly', '2025-04-11', 'April 11, 2025', 'Assembly of steel structures', 'Preparing the site, joining by welding and bolting, cranes and lifts, safety and what the cost depends on.', 'montaz-konstrukcji-stalowych'),
  ('dismantling', '2025-04-11', 'April 11, 2025', 'Dismantling of steel structures', 'Cutting, demolition machines and rope access, for halls, chimneys, masts and bridges, and what happens to the scrap.', 'demontaz-konstrukcji-stalowych'),
  ('fire', '2024-10-18', 'October 18, 2024', 'Fire protection of steel structures', 'Intumescent paints, sprays and boards, and what the resistance classes from R15 to R240 mean.', 'zabezpieczenia-ppoz-konstrukcji-stalowych'),
  ('stairs', '2024-10-16', 'October 16, 2024', 'Stairs on a metal structure', 'Types of stairs, railings from glass to mesh, assembly and the parts that make up the price.', 'schody-na-konstrukcji-metalowej'),
  ('solar', '2024-10-11', 'October 11, 2024', 'Ground structures for solar panels', 'Galvanised steel, aluminium or Magnelis, driven or screwed posts, and how to prepare the ground.', 'konstrukcja-pod-panele-fotowoltaiczne-na-gruncie-wszystko-co-trzeba-wiedziec'),
  ('structure', '2024-03-07', 'March 7, 2024', 'From design to production', 'What a structure is made of, how it is designed and produced step by step, and why the documentation matters.', 'konstrukcja-stalowa')]
EN = {'welding': 'article-welding.html', 'steels': 'article-steels.html'}
import json, html as esc
BOOK = [['structure', 'Steel structures, from design to production', f'article-{READS[5][0]}.html', 0], ['welding', 'Guide to welding steel structures', EN['welding'], 0], ['stairs', 'Stairs on a metal structure', f'article-{READS[3][0]}.html', 0], ['steels', 'Black steel and stainless steel', EN['steels'], 0], ['solar', 'Ground structures for solar panels', f'article-{READS[4][0]}.html', 0], ['dismantling', 'Dismantling of steel structures', f'article-{READS[1][0]}.html', 0]]
read = lambda i, img, iso, day, name, text, slug: f'<li{"" if i else " class=on"}><a href="article-{img}.html"><time datetime="{iso}">{day}</time><div><h3>{name}</h3><p>{text}</p></div><span><img src="assets/blog/{img}.webp" alt="" loading="lazy" decoding="async"></span></a></li>'
page('blog.html', 'Blog', 'Experience, tips and trends in steel: articles by Vitworker about welding, materials, assembly and steel structures.', '', 'Have a question about steel?', '#fff',
  hero('blog-hero', 'Blog', 'We share what we know about steel: experience, tips and the latest trends in steel technology.', extra=f'<div class="leaf" data-topics="{esc.escape(json.dumps(BOOK))}"><a href="{BOOK[0][2]}">{BOOK[0][1]}</a><button type="button" class="go-to">Turn the page</button></div>')
  + lead('Start here', 'Two guides to begin with: how steel is welded, and which steel to choose.', id='articles')
  + '  <section class="white shelf">' + POSTS + '</section>\n'
  + lead('More guides', 'Six guides about design, assembly, dismantling, fire protection, stairs and solar panels.', 'night', id='guides')
  + '  <section class="reads night"><ul data-one>' + ''.join(read(i, *r) for i, r in enumerate(READS)) + '</ul></section>\n'
  + f'''  <section id="compare" class="duel white"><canvas aria-hidden="true"></canvas><h2 class="big" data-type>Black or stainless?</h2>
    <div class="sides"><div class="a"><h3>Black steel</h3><p>Strong and lasting. Choose it when function matters more than looks.</p></div>
    <div class="lever"><input type="range" min="0" max="100" value="50" aria-label="From black steel to stainless steel"><a href="{EN['steels']}">Read the comparison</a></div>
    <div class="b"><h3>Stainless steel</h3><p>Resists corrosion and looks elegant. Choose it for outdoor use and where design matters.</p></div></div></section>
''',
  'page-blog.js', ORDER[1], 'What we do')

# ---------------------------------------------------------------- contact
GO = 'https://www.google.com/maps/dir/?api=1&amp;destination=Vitworker+sp.z.o.o+-+Biuro,+Grunwaldzka+235,+85-438+Bydgoszcz'
OSM = '<small class="osm">Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></small>'
AGATA, VITALI = ('agata', 'Agata Saganowska', 'Chief Operating Officer', '+48 790 799 294', 'agata.saganowska'), ('vitali', 'Vitali Kutsyi', 'Founder', '+48 516 183 476', 'vitali.kutsyi')
SUBJECTS = [('Employee outsourcing', AGATA), ('Mobile welding, assembly and disassembly', VITALI)]
def whom(i, subject, p):
    img, name, post, tel, mail = p
    return f'<li{"" if i else " class=on"}><h3><button type="button" aria-expanded="{str(not i).lower()}" aria-controls="w{i}">{subject}</button></h3><div id="w{i}"><img src="assets/about/{img}.webp" alt="" loading="lazy" decoding="async"><div class="to"><strong>{name}</strong><p>{post}</p><a href="tel:{tel.replace(" ", "")}">{tel}</a><a href="mailto:{mail}@vitworker.com">{mail}<wbr>@vitworker.com</a><button type="button" class="go-to" data-topic="{subject}">Write a message</button></div></div></li>'
page('contact.html', 'Contact', 'Vitworker, ul. Grunwaldzka 235, 85-438 Bydgoszcz, Poland. Phone +48 535 239 565, biuro@vitworker.com. People to talk to and the way to us.', '', 'Write to us', '#030404',
  hero('contact-hero', 'Contact', 'ul. Grunwaldzka 235<br>85-438 Bydgoszcz, Poland', '<a class="go-to" href="#order">Write to us</a><a class="go-to plain" href="#way">How to get here</a>', extra='<a class="dial" href="tel:+48535239565">+48 535 239 565</a>' + OSM)
  + '  <section id="ask" class="whom night"><h2>What would you like to talk about?</h2><ul data-one>' + ''.join(whom(i, *s) for i, s in enumerate(SUBJECTS)) + '</ul></section>\n'
  + lead('How to get here', 'We are in the west of Bydgoszcz. This is a model of the real streets around us.')
  + story('way', [
    f'<h3>One address</h3><p>Our office and our production hall are both at ul.&nbsp;Grunwaldzka&nbsp;235.</p><div class="acts"><a class="go-to" href="{GO}">Open in Google Maps</a></div>',
    '<h3>By car</h3><p>Grunwaldzka is national road 80. We are just south of its junction with ul.&nbsp;Kolbego.</p>',
    '<h3>By bus</h3><p>Get off at Grunwaldzka / Kolbego. The nearest platform is about 130 metres from us in a straight line.</p>',
    '<h3>By train</h3><p>The nearest railway platforms are about 400 metres to the west. Check the timetable to see which trains stop there.</p>'], OSM)
  + wide('hall', 'A large steel structure under the overhead crane in the Vitworker hall', 'Come and visit us', 'You are welcome in our office, and in the production hall where the structures are made.', '50% 55%').replace('assets/services/', 'assets/contact/'),
  'page-contact.js', ('about.html', 'About us'), 'Who we are',
  who='<ul class="people"><li><h3>Phone</h3><p>Office</p><a href="tel:+48535239565">+48 535 239 565</a></li><li><h3>E-mail</h3><p>Office</p><a href="mailto:biuro@vitworker.com">biuro@vitworker.com</a></li></ul>')

# ---------------------------------------------------------------- certificates and references
# numbers and dates are copied from the scans on vitworker.com
scan = lambda img, name, cls='go-to', text='Open the certificate': f'<button type="button" class="{cls}" data-scan="assets/certificates/{img}.webp" data-name="{name}">{text}</button>'
def paper(name, code, text, no, by, dates, img):
    rows = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in [('Number', no), ('Issued by', by)] + dates)
    return f'<h3>{name}</h3><p><b>{code}</b> {text}</p><dl>{rows}</dl>' + scan(img, f'Certificate {code}'.replace('\u00a0', ' '))
LETTERS = [('kghm', 'KGHM Polska Miedź', 'Copper smelter in Legnica, 2019', 'Thank you for the professionalism and commitment of the whole crew, without whom the success of the projects at the smelter would not have been possible.', 'Michał Topolnicki, General Director of the Legnica smelter'),
  ('bsb', 'BSB Poland', 'Steel structures, Ciechocin', 'Vitworker is a reliable and experienced contractor. Our cooperation runs smoothly and with great commitment.', 'Piotr Cyrankowski, HR Manager'),
  ('metalko', 'Metalko', 'Chemical plant equipment, Bydgoszcz, 2019', 'We can recommend Vitworker as a trustworthy business partner that provides its services professionally and reliably.', 'Janusz Olszewski, President'),
  ('prodmet', 'Prod-Met', 'Czersk, 2019', 'We are pleased with the many years of cooperation and with the professionalism of Vitworker.', 'Sławomir Rompkowski, Owner')]
letter = lambda i, img, name, what, quote, who: f'<li{"" if i else " class=on"}><div class="sheet"><img src="assets/certificates/{img}.webp" alt="" loading="lazy" decoding="async"></div><div class="said"><h3>{name}</h3><p class="what">{what}</p><div class="more"><blockquote>{quote}</blockquote><p>{who}</p>{scan(img, "Letter from " + name, "go-to light", "Open the letter")}</div></div></li>'
page('certificates.html', 'Certificates and references', 'Certificates of Vitworker for steel structures, welding, railway vehicles, containers and quality management, and letters from clients.', '', 'Need a document for your tender?', '#030404',
  hero('papers-hero', 'Certificates and references', 'Independent bodies have checked how we weld and how we work. Here are their documents, and letters from our clients.', '<a class="go-to" href="#certificates">See the certificates</a><a class="go-to plain" href="#references">Read the letters</a>', long=True)
  + lead('What the certificates cover', 'Five documents from three certification bodies, with the numbers and dates written on them.')
  + story('certificates', [
    paper('Steel structures', 'EN 1090-1', 'Factory production control for welded and bolted structural components, up to execution class EXC4.', '2527-CPR-1A.477.02', 'TÜV SÜD Polska', [('First issued', 'June 14, 2021'), ('Reviewed', 'August 3, 2023'), ('Next audit by', 'May 27, 2025')], 'en1090'),
    paper('Fusion welding', 'PN-EN ISO 3834-2', 'Quality requirements for fusion welding processes.', 'TSP-3834-640.00', 'TÜV SÜD Polska', [('Period', 'June 14, 2021 to June 13, 2026')], 'iso3834'),
    paper('Railway vehicles', 'PN-EN 15085-2', 'Welding of railway vehicles and their components, at the CL1 classification level.', 'TSP-15085-179.01', 'TÜV SÜD Polska', [('Period', 'April 4, 2022 to April 3, 2025')], 'en15085'),
    paper('Containers', 'PRS approval', 'Building and repairing containers with welding processes 135 and 141.', 'TT/921/710401/23', 'Polish Register of Shipping', [('Period', 'April 5, 2023 to April 5, 2026')], 'prs'),
    paper('Quality management', 'PN-EN ISO 9001', 'Prefabrication and assembly of steel structures, steel processing and welding services.', '3659/09/2023/J/C', 'Polska Akademia Jakości Cert', [('Period', 'September 11, 2023 to September 10, 2026')], 'iso9001')])
  + lead('What clients say', 'Four letters of reference. We have translated the quotes from Polish.', 'night', id='references')
  + '  <section class="letters night"><ul data-one>' + ''.join(letter(i, *l) for i, l in enumerate(LETTERS)) + '</ul></section>\n'
  + '  <dialog id="scan" aria-labelledby="scan-name"><div><h2 id="scan-name"></h2><button type="button">Close</button></div><img alt=""></dialog>\n',
  'page-papers.js', ('index.html#projects', 'Our projects'), 'See the work')

# ---------------------------------------------------------------- career and the job offers
# texts follow vitworker.com/en/career/ and the five job-offer pages
JOBS = [
  ('welder', 'job-welder.html', 'Welder', 'Weld steel, metals and other materials to the needs of each project, then measure and check your own seams.',
    [('Weld', 'Join various types of steel, metals and other materials according to project requirements.'), ('Measure and check', 'Take measurements and assess finished welds, so that they meet industry norms and standards.'), ('Look after the equipment', 'Maintain and service the welding equipment and report defects or repairs it needs.'), ('Work with the team', 'Help to carry out construction and production projects effectively.'), ('Stay safe', 'Follow the safety and hygiene rules for welding.')],
    ['have experience in welding various types of materials', 'like working in a dynamic production environment', 'can read and interpret technical drawings', 'pay attention to details'], 'Welding certificates are an additional advantage.'),
  ('painter', 'job-painter.html', 'Painter', 'Prepare and paint various surfaces, so that the finish lasts and looks good.',
    [('Paint', 'Paint various surfaces and give them a durable finish that looks good.'), ('Prepare the surface', 'Remove rust, sand the surface and apply a suitable primer.'), ('Mix the colours', 'Select and mix colours to customer requirements and industry standards.'), ('Look after the tools', 'Keep painting tools and equipment in good condition and report the repairs they need.'), ('Stay safe', 'Follow safety and hygiene standards, especially when you handle chemicals.')],
    ['have experience in painting industrial surfaces, such as metal and concrete', 'know various painting techniques and can operate specialised equipment', 'can work in industrial conditions, sometimes in hard-to-reach places', 'work well both on your own and in a team', 'care about quality and how the details look'], ''),
  ('cnc', 'job-cnc-operator.html', 'CNC operator', 'Program and run CNC machines that make precise parts from technical drawings.',
    [('Run the machine', 'Operate CNC machines and make precise parts according to drawings and specifications.'), ('Program it', 'Program and configure the machines and adjust their settings to each production job.'), ('Check the parts', 'Monitor production, control quality and make adjustments when something deviates.'), ('Keep it in shape', 'Keep the machines in good technical condition with regular maintenance and inspections.'), ('Work with the team', 'Improve processes and reach production goals together with the rest of the team.')],
    ['have experience with CNC machines, especially with programming', 'can read technical drawings and material specifications', 'are precise and can work in a dynamic production environment', 'can solve technical problems with CNC machines', 'communicate well and work as part of a team'], ''),
  ('machinist', 'job-machinist.html', 'Machinist', 'Cut, bend, weld and assemble steel parts, and repair metal structures and machinery.',
    [('Make steel parts', 'Cut, bend, weld and assemble steel components according to technical drawings.'), ('Repair', 'Repair and maintain metal structures and machinery and find what causes a fault.'), ('Fit', 'Prepare components for assembly and fit them with various locksmith techniques.'), ('Keep order', 'Look after your tools and workplace and report any problems with the equipment.'), ('Work with the team', 'Work with designers and other specialists to get the best result.')],
    ['have experience as a machinist, especially in assembly and repairs', 'know various welding techniques and can operate machining tools', 'can read and interpret technical drawings', 'work on your own, react quickly and make safe decisions', 'communicate well and cooperate in a team'], ''),
  ('assembler', 'job-assembler.html', 'Assembler', 'Assemble and take apart structures, machines and devices, from the first bolt to the final test.',
    [('Assemble', 'Put together and take apart structural elements, machines or devices according to technical drawings.'), ('Prepare the place', 'Prepare the surface, assemble supporting structures and fasten the components.'), ('Connect and test', 'Assemble mechanical and electrical systems, configure them and test that they work correctly.'), ('Repair', 'Repair and maintain installations, find faults and remove them.'), ('Work with the team', 'Solve assembly and maintenance problems together with the rest of the team.')],
    ['have experience in assembling mechanical or electrical structures', 'understand technical drawings and follow the documentation accurately', 'can work with various tools and assembly equipment', 'solve problems and make decisions on your own', 'work well with others and want to learn new assembly skills'], '')]
pick = lambda name, value, on=False, kind='radio', more='': f'<label class="pick"><input type="{kind}" name="{name}" value="{value}"{" checked" if on else ""}{more}><span>{value}</span></label>'
def apply(title):
    field = lambda text, name, more='': f'<label>{text}<input name="{name}"{more}></label>'
    group = lambda text, name, values, on='', cls='': f'<fieldset{cls}><legend>{text}</legend>' + ''.join(pick(name, v, v == on) for v in values) + '</fieldset>'
    return ('<form novalidate class="apply"><h3>About you</h3>'
      + group('Which position are you applying for?', 'position', [j[2] for j in JOBS], title, ' class="wide"')
      + field('First and last name', 'person', ' autocomplete="name" required') + field('Phone number', 'phone', ' type="tel" autocomplete="tel" required') + field('E-mail (optional)', 'email', ' type="email" autocomplete="email"') + field('Nationality', 'nationality') + field('Place of residence', 'residence')
      + group('Are you ready to move?', 'move', ['Yes', 'No']) + group('Your experience', 'experience', ['No experience', 'Over 1 year', 'Over 3 years', 'Over 5 years'], '', ' class="wide"')
      + '<label class="pick agree wide"><input type="checkbox" name="consent" value="yes" required><span>I consent to the processing of my personal data for the purposes necessary to carry out the recruitment process.</span></label>'
      + '<details class="wide"><summary>Legal basis</summary><p>Act of May 10, 2018, on the protection of personal data (Journal of Laws of 2018, item 1000) and Regulation (EU) 2016/679 of the European Parliament and of the Council of April 27, 2016 (GDPR).</p></details>'
      + '<button type="submit">Send the application</button><p class="note" role="status"></p></form>')
OFFICE = '<ul class="people"><li><h3>Phone</h3><p>Office</p><a href="tel:+48535239565">+48 535 239 565</a></li><li><h3>E-mail</h3><p>Office</p><a href="mailto:biuro@vitworker.com">biuro@vitworker.com</a></li></ul>'
def job_page(file, title, *rest, position='', **more):
    page(file, title, *rest, who=OFFICE, **more); f = HERE / file; s = f.read_text(encoding='utf-8')
    s = re.sub(r'<form novalidate>.*?</form>', lambda m: apply(position), s, count=1, flags=re.S)
    f.write_text(s, encoding='utf-8', newline='\n')

art = lambda d: f'<svg viewBox="0 0 240 120" aria-hidden="true">{d}</svg>'
PERKS = [
  ('Competitive pay', 'You get a competitive rate and bonuses that depend on your results.', art('<g class="soft"><path d="M60 104h120"/></g>' + ''.join(f'<path class="u{i}" d="M84 {92 - i * 17}c0-7 72-7 72 0v9c0 7-72 7-72 0zM84 {92 - i * 17}c0 7 72 7 72 0"/>' for i in range(4)))),
  ('A place to live', 'We provide accommodation and transport to work.', art('<path class="u2" d="M62 58L120 16l58 42"/><path d="M76 60v46h88V60"/><path class="soft" d="M108 106V78h24v28"/><path class="soft u0" d="M88 70h12v12H88zM140 70h12v12h-12z"/>')),
  ('Room to grow', 'Training and refresher courses help you to develop in your trade.', art('<path d="M58 106h30V84h30V62h30V40h34"/><path class="soft" d="M58 106h124"/><path class="u3" d="M88 62l56-44M124 18h20v20"/>')),
  ('Help at the start', 'We give advice and support while you settle in.', art('<circle cx="120" cy="60" r="46"/><circle cx="120" cy="60" r="20"/><path class="turn soft" d="M106 46L87 27M134 46l19-19M106 74L87 93M134 74l19 19"/>')),
  ('Plenty of hours', 'Working hours depend on the project. You can usually work overtime.', art('<circle cx="120" cy="60" r="48"/><path class="soft" d="M120 18v8M120 94v8M78 60h8M154 60h8"/><path class="hand" d="M120 60V28"/><path d="M120 60l20 12"/>')),
  ('Training for beginners', 'If you have little experience, we train you further. With a welding school, we can help you get the certificates you need.', art('<path d="M74 52c0-52 92-52 92 0v30c0 14-14 26-46 26S74 96 74 82z"/><path class="u1" d="M88 50h64v24H88z"/><path class="soft u1" d="M98 58h44"/>'))]
QUESTIONS = [
  ('Do I need my own equipment and tools?', 'No. The company provides all the equipment and tools you need for work.'),
  ('What are the working hours?', 'They depend on the project. Usually you can also work overtime.'),
  ('Are there other benefits?', 'Yes. Get in touch and we will go through them with you.'),
  ('Can you find me a place to live?', 'Yes. We provide accommodation, advice and full support in everything connected with work.'),
  ('What experience do I need?', 'We have many different jobs, for experienced workers and for beginners.'),
  ('Do I have to read technical drawings?', 'Some offers require it, but not all of them.'),
  ('Do you help with welding training?', 'Yes. Together with a welding school we can help you get the certificates you want.'),
  ('Will I work outside Bydgoszcz?', 'It is possible. We have job offers in locations throughout Poland.')]
folds = lambda items: '<div class="folds">' + ''.join(f'<details name="q"{"" if i else " open"}><summary>{a}</summary><div class="in one">{b}</div></details>' for i, (a, b) in enumerate(items)) + '</div>'
tabs = ''.join(f'<button type="button" role="tab" id="t{i}" aria-controls="n{i}" aria-selected="{str(not i).lower()}" tabindex="{0 if not i else -1}" data-job="{j[0]}" data-href="{j[1]}">{j[2]}</button>' for i, j in enumerate(JOBS))
notes = ''.join(f'<div role="tabpanel" id="n{i}" aria-labelledby="t{i}"{"" if i else " class=on"}><p>{j[3]}</p><a class="go-to" href="{j[1]}">See the offer</a></div>' for i, j in enumerate(JOBS))
job_page('career.html', 'Career', 'Job offers at Vitworker in Bydgoszcz, Poland: welder, painter, CNC operator, machinist and assembler.', '', 'Apply for a job', '#030404',
  hero('career-hero', 'Career', 'Our team is growing. Join us, learn from the people around you and move up step by step.', '<a class="go-to" href="#range">See the job offers</a><a class="go-to plain" href="#order">Apply</a>')
  + f'  <section id="range" class="range openings night"><canvas aria-hidden="true"></canvas><h2>Current job offers in Bydgoszcz</h2><div class="names" role="tablist" aria-orientation="vertical">{tabs}</div><div class="notes">{notes}</div></section>\n'
  + lead('What we offer', 'We are looking for people from all over the world, both experienced and at the start of their career.', id='offer')
  + '  <section class="perks white"><ul>' + ''.join(f'<li>{c}<h3>{a}</h3><p>{b}</p></li>' for a, b, c in PERKS) + '</ul></section>\n'
  + '  <section class="why night" id="questions"><h2 class="big" data-type>Before you apply</h2>' + folds(QUESTIONS) + '</section>\n',
  'page-career.js', ('about.html', 'About us'), 'Meet the team')
GET = lambda work: cells([('Stable employment', 'A steady job in a reputable company with good working conditions.'), ('Pay and bonuses', 'A competitive salary, and bonuses that depend on your results.'), ('Training', 'Training and refresher courses help you to develop in your trade.'), ('Equipment', f'You get the equipment and tools you need for {work}.'), ('Good atmosphere', 'We cooperate and respect every employee.'), ('Home and transport', 'We provide accommodation and transport to work.')])
for n, (key, file, title, text, tasks, fits, plus) in enumerate(JOBS):
    after = JOBS[(n + 1) % 5]; work = {'welder': 'welding', 'painter': 'painting', 'cnc': 'machining', 'machinist': 'metalwork', 'assembler': 'assembly'}[key]
    job_page(file, title, f'Job offer at Vitworker, Bydgoszcz: {title}. {text}', '', f'Apply as {"an" if title[0] == "A" else "a"} {title if key == "cnc" else title.lower()}', '#030404',
      hero(key, title, text, '<a class="go-to" href="#order">Apply for this job</a><a class="go-to plain" href="career.html#range">All job offers</a>', extra='<p class="spot">Workplace: Bydgoszcz</p>', long=True)
      + lead('What you will do', 'Five tasks that wait for you in our team.')
      + story('tasks', [f'<h3>{a}</h3><p>{b}</p>' for a, b in tasks])
      + f'  <section class="fit blue" id="fit" data-run><h2 class="big" data-type>Join us if you</h2><div><ul>' + ''.join(f'<li style="--i:{i}">{x}</li>' for i, x in enumerate(fits)) + '</ul>' + (f'<p>{plus}</p>' if plus else '') + '</div></section>\n'
      + f'  <section class="why night" id="get"><h2 class="big" data-type>What you get</h2>{GET(work)}</section>\n',
      'page-job.js', position=title, nxt=(after[1], after[2]), label='Next job offer')

# ---------------------------------------------------------------- articles
# English versions of the articles on vitworker.com; the texts are in texts/*.md: "## " chapter, "- " list, "| " table, "@@" place of the scene, "?? " question
ARTICLES = [
  ('welding', 'Guide to welding steel structures', '2024-03-06', 'March 6, 2024', 'projects/blog-weld', 'Weld seam on the edge of a steel structure', '', 'steels',
    rng('Three methods', [('Coated electrode', 'Also called MMA. Simple equipment that reaches difficult places. Used in construction, heavy industry and repairs.'), ('MIG and MAG', 'A wire is fed all the time and gas shields the weld: argon for MIG, active gases such as CO₂ for MAG. Fast and efficient.'), ('TIG', 'A tungsten electrode that does not melt, and a filler added by hand. For thin walls and materials such as aluminium.')])),
  ('steels', 'Black steel and stainless steel', '2024-01-23', 'January 23, 2024', 'projects/blog-steel', 'Black steel profiles next to stainless steel pipes', '', 'structure',
    '  <section id="compare" class="duel white"><canvas aria-hidden="true"></canvas><h2 class="big" data-type>Side by side</h2><div class="sides"><div class="a"><h3>Black steel</h3><p>Strong and lasting. For function.</p></div><div class="lever"><input type="range" min="0" max="100" value="50" aria-label="From black steel to stainless steel"></div><div class="b"><h3>Stainless steel</h3><p>Elegant and resistant to corrosion. For design and outdoor use.</p></div></div></section>\n'),
  ('structure', 'Steel structures, from design to production', '2024-03-07', 'March 7, 2024', 'blog/structure', 'A steel structure', READS[5][5], 'assembly',
    story('stages', ['<h3>Cut and bend</h3><p>Steel is cut, bent and drilled according to the technical documentation.</p>', '<h3>Join</h3><p>The parts are welded, riveted or bolted together.</p>', '<h3>Protect</h3><p>The surface is ground, cleaned and then painted or galvanised against corrosion.</p>', '<h3>Check</h3><p>Finished parts are compared with the documentation and the quality standards.</p>', '<h3>Deliver and assemble</h3><p>The parts travel to the site and are assembled according to the design.</p>'])),
  ('assembly', 'Assembly of steel structures', '2025-04-11', 'April 11, 2025', 'blog/assembly', 'Assembly of a steel structure', READS[0][5], 'dismantling',
    story('stages', ['<h3>Prepare the site</h3><p>Earthworks and foundations give the structure a stable base. Mistakes here cause delays and extra costs later.</p>', '<h3>Set up the columns</h3><p>They are the base of the whole structure.</p>', '<h3>Install the girders</h3><p>They connect the columns and give the structure its strength and stability.</p>', '<h3>Close it in</h3><p>Walls and a roof protect the building from the weather.</p>'])),
  ('dismantling', 'Dismantling of steel structures', '2025-04-11', 'April 11, 2025', 'blog/dismantling', 'Dismantling of a large metal structure', READS[1][5], 'fire',
    story('stages', ['<h3>Prepare and secure</h3><p>The structure is analysed, dangers are identified, and electricity, gas and water are disconnected.</p>', '<h3>Take it apart</h3><p>Elements are cut and lowered one by one. Materials are sorted straight away.</p>', '<h3>Take it away</h3><p>The scrap goes to recycling. A planned route keeps the transport safe and the cost under control.</p>'])),
  ('fire', 'Fire protection of steel structures', '2024-10-18', 'October 18, 2024', 'blog/fire', 'Fire protection of a steel structure', READS[2][5], 'stairs',
    rng('Three ways to protect steel', [('Paint that swells', 'Intumescent paint can grow up to 50 times in volume. It becomes a layer that insulates the steel.'), ('Spray', 'A special mortar is sprayed on. The layer is light and does not burden the structure.'), ('Boards', 'Fire-protection boards close the profile in a box. They are durable and quick to fit.')])),
  ('stairs', 'Stairs on a metal structure', '2024-10-16', 'October 16, 2024', 'blog/stairs', 'Stairs on a metal structure', READS[3][5], 'solar',
    rng('Which stairs fit your space?', [('One beam', 'A single beam under the steps. A simple, light look.'), ('Two beams', 'Two beams carry the steps. Stable, durable and simple.'), ('Winder steps', 'The steps turn the corner, so the stairs fit where space is limited.'), ('Spiral', 'Saves the most space and gives the room its own character.'), ('Two flights', 'Two straight runs with a landing between them.')])),
  ('solar', 'Ground structures for solar panels', '2024-10-11', 'October 11, 2024', 'blog/solar', 'Solar panels on a ground structure', READS[4][5], 'welding',
    rng('How to fix it to the ground', [('Driven posts', 'Posts are driven straight into stable ground. Simple and effective.'), ('Screwed posts', 'They hold more firmly in weaker soil and where the wind is strong.'), ('Concrete base', 'For loose or wet ground, where other methods may not be enough.'), ('Concrete blocks', 'The weight holds the structure. Quick to set up and to move, good for small installations.')]))]
def prose(text):
    out, kind = [], ''
    def close():
        nonlocal kind
        if kind: out.append({'- ': '</ul>', '| ': '</table></div>'}[kind]); kind = ''
    for line in text.strip().split('\n'):
        k = line[:2] if line[:2] in ('- ', '| ') else ''
        if k != kind: close()
        if k == '- ': out.append(('' if kind else '<ul>') + f'<li>{line[2:]}</li>')
        elif k == '| ':
            c = [x.strip() for x in line.strip('| ').split('|')]; tag = 'td' if kind else 'th scope="col"'
            out.append(('' if kind else '<div class="sheet-in"><table>') + '<tr>' + ''.join(f'<{tag}>{x}</{tag[:2]}>' for x in c) + '</tr>')
        elif line.startswith('## '): out.append(f'<h2 id="{anchor(line[3:])}">{line[3:]}</h2>')
        elif line: out.append(f'<p>{line}</p>')
        kind = k
    close(); return ''.join(out)
anchor = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
for key, title, iso, day, img, alt, polish, after, scene in ARTICLES:
    text = (HERE / 'texts' / f'{key}.md').read_text(encoding='utf-8'); body, *qa = re.split(r'^\?\? ', text, flags=re.M)
    intro, rest = body.split('\n\n', 1) if '\n\n' in body else (body, ''); first, second = rest.split('@@'); heads = re.findall(r'^## (.+)$', rest, re.M); minutes = max(2, round(len(re.sub(r'<[^>]+>', ' ', text + scene).split()) / 200))
    toc = '<nav class="toc" aria-label="In this article"><ol>' + ''.join(f'<li><a href="#{anchor(h)}">{h}</a></li>' for h in heads) + '</ol></nav>'
    part = lambda t: f'  <section class="read white">{toc}<div class="prose">{prose(t)}</div></section>\n' if t.strip() else ''
    source = f'<p class="source">A shortened English version. <a href="{SITE}{polish}/" hreflang="pl">Read the original in Polish</a></p>' if polish else ''
    nxt = next(a for a in ARTICLES if a[0] == after)
    page(f'article-{key}.html', title, intro.replace('"', '&quot;'), title, 'Ask us about your project', '#030404',
      hero(key, title, f'<time datetime="{iso}">{day}</time>. {minutes} minutes to read.', '<a class="go-to" href="#start">Read the article</a><a class="go-to plain" href="blog.html">All articles</a>', tone='white article')
      + f'  <section id="start" class="opening white" data-run><figure><img src="assets/{img}.webp" alt="{alt}" decoding="async"></figure><div><p>{intro}</p>{source}</div></section>\n'
      + part(first) + scene + part(second)
      + '  <section class="why night" id="questions"><h2 class="big" data-type>Questions</h2>' + folds([q.strip().split('\n', 1) for q in qa]) + '</section>\n',
      'page-article.js', (f'article-{after}.html', nxt[1]), 'Next article')
# the list of articles for the search in the header
import json
(HERE / 'guides.js').write_text('// Made by pages.py: the articles for the search in the header.\nexport const GUIDES = ' + json.dumps([[a[1], ' '.join(re.findall(r'^(?:## |\?\? )(.+)$', (HERE / 'texts' / f'{a[0]}.md').read_text(encoding='utf-8'), re.M) + re.findall(r'<(?:h3|button)[^>]*>([^<]+)', a[8])), f'article-{a[0]}.html'] for a in ARTICLES], indent=1) + ';\n', encoding='utf-8', newline='\n')
