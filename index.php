<?php
$sequence = is_file(__DIR__.'/assets/pose/frames.json') ? 'pose' : 'walk';
$profile = require __DIR__ . '/config.php';
$phone = preg_replace('/\D/', '', $profile['whatsapp']);
$wa = preg_match('/^[1-9]\d{6,14}$/', $phone) ? 'https://wa.me/'.$phone.'?text='.rawurlencode('Hi Abdulla, I would like to discuss document control.') : '';
require __DIR__.'/consultation.php';
function e($value) { return htmlspecialchars($value, ENT_QUOTES, 'UTF-8'); }
$projects = [
 ['01','Drawing register','REVISED\nDRAWING.','register','Floor plan / A-102','A revised floor plan arrives while the previous issue is still in the site folder.', ['Compare the drawing number and revision on the title block with the incoming transmittal.', 'Log Rev 03 and its approval status in the drawing register.', 'Once authorised for issue, replace the site copy and retain Rev 02 as superseded.'],'REV 03',['A-102 / Level 01','Issue authorisation','Previous revision'],['Logged','Confirmed','Archived']],
 ['02','Technical submittal','REVIEW\nCYCLE.','review','Material submittal / MS-014','A contractor resubmits a material data sheet after the consultant requests changes.', ['Link the resubmission to the original comments and check the response sheet.', 'Route the package to the assigned reviewer and record the due date.', 'Track the response and issue the recorded decision to the contractor.'],'MS-014',['Response sheet','Reviewer','Decision'],['Attached','Assigned','Pending']],
 ['03','Project closeout','FINAL\nHANDOVER.','handover','Handover package / Zone B','The facilities team needs a complete, searchable set of records before taking over Zone B.', ['Reconcile as-built drawings, operating manuals and warranties against the handover index.', 'Flag missing signatures and request the outstanding files from their owners.', 'Verify the final links, issue the indexed package and file the signed receipt.'],'ZONE B',['As-built drawings','O&M manuals','Handover receipt'],['Indexed','Verified','Filed']]
];
?><!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101011"><meta name="description" content="Abdulla S — document controller managing project records, drawing revisions, technical submittals and handover files."><title>Abdulla S — Document Controller</title><link rel="stylesheet" href="assets/style.css?v=<?= filemtime(__DIR__.'/assets/style.css') ?>"><link rel="stylesheet" href="assets/depth.css?v=<?= filemtime(__DIR__.'/assets/depth.css') ?>"><link rel="stylesheet" href="assets/walk.css?v=<?= filemtime(__DIR__.'/assets/walk.css') ?>"><link rel="stylesheet" href="assets/qa.css?v=<?= filemtime(__DIR__.'/assets/qa.css') ?>"><link rel="stylesheet" href="assets/orbit.css?v=<?= filemtime(__DIR__.'/assets/orbit.css') ?>"><link rel="stylesheet" href="assets/testing-strip.css?v=<?= filemtime(__DIR__.'/assets/testing-strip.css') ?>"><script defer src="assets/testing-strip.js?v=<?= filemtime(__DIR__.'/assets/testing-strip.js') ?>"></script><script defer src="assets/<?= $sequence ?>.js?v=<?= filemtime(__DIR__."/assets/$sequence.js") ?>"></script><script defer src="assets/app.js?v=<?= filemtime(__DIR__.'/assets/app.js') ?>"></script><link rel="stylesheet" href="assets/contact.css?v=<?= filemtime(__DIR__.'/assets/contact.css') ?>"><script defer src="assets/contact.js?v=<?= filemtime(__DIR__.'/assets/contact.js') ?>"></script><link rel="stylesheet" href="assets/finish.css?v=<?= filemtime(__DIR__.'/assets/finish.css') ?>"><link rel="stylesheet" href="assets/process.css?v=<?= filemtime(__DIR__.'/assets/process.css') ?>">
<script type="module" src="assets/process.js?v=<?= filemtime(__DIR__.'/assets/process.js') ?>"></script></head>
<body>



<script defer src="assets/interactions.js?v=<?= filemtime(__DIR__.'/assets/interactions.js') ?>"></script>
<script type="module" src="assets/scene.js?v=<?= filemtime(__DIR__.'/assets/scene.js') ?>"></script>
<canvas id="depth" aria-hidden="true"></canvas>
<div class="loader" aria-hidden="true"><span>DOCUMENT CONTROL</span><strong id="load-count">00</strong><span>ABDULLA S / PORTFOLIO</span></div>
<a class="skip" href="#main">Skip to content</a>
<header><a class="logo" href="#home" aria-label="Abdulla S home">ABDULLA<span>®</span></a><button class="menu-toggle" aria-expanded="false" aria-controls="navigation">Menu <span>+</span></button><nav id="navigation" aria-label="Main navigation"><a href="#about">About</a><a href="#work">Work</a><a href="#services">Services</a><a href="#skills">Skills</a><a class="nav-contact" href="#contact">Let’s talk <span>↗</span></a></nav></header>
<main id="main">
<div id="home" class="walk-track"><section class="hero">
 <div class="hero-name" aria-hidden="true">ABDULLA<span> S.</span></div>
 <div class="hero-copy"><h1>DOCUMENT<br><span class="brand-text">CONTROLLER.</span></h1><p class="intro">The right revision in the hands<br>of the people who need it.</p><p class="hero-description">I track drawings, approvals and transmittals <br>from first submission to final handover.</p><div class="actions"><a class="button primary" href="#work">Explore my approach <span>↗</span></a><a class="button outline" href="#contact">Let’s connect <span>↗</span></a></div></div>
 <div class="hero-visual">
   <div class="halo"></div><div class="orbit-line"></div>
   <div class="walk-media <?= $sequence ?>" data-frames="<?= e(file_get_contents(__DIR__."/assets/$sequence/frames.json")) ?>">
     <?php if ($sequence==='pose'): ?>
     <picture>
       <source media="(max-width: 600px)" srcset="assets/pose/576-1.webp">
       <img src="assets/pose/864-1.webp" width="864" height="1080" fetchpriority="high" alt="Abdulla S walking forward and folding his arms">
     </picture>
     <?php else: ?>
     <picture><source media="(max-width: 600px)" srcset="assets/walk/460-0.webp"><img src="assets/walk/736-0.webp" width="736" height="1080" alt="Abdulla S walking forward in a blue shirt" fetchpriority="high"></picture>
     <?php endif; ?>
     <canvas aria-hidden="true"></canvas>
   </div>
   <span class="model bug" data-shape="folder" aria-hidden="true">▤</span>
   <span class="model check" data-shape="check" aria-hidden="true">✓</span>
   <span class="model coil" data-shape="sheet" aria-hidden="true">▧</span>
 </div>
 <div class="hero-bottom"><span>PORTFOLIO — <?= date('Y') ?></span></div>
</section></div><div class="marquee" aria-hidden="true"><div><?php for ($i=0;$i<4;$i++): ?>DRAWING REGISTERS <span>✳</span> REVISION CONTROL <span>✳</span> TRANSMITTALS <span>✳</span> <?php endfor; ?></div></div>
<section id="about" class="section about" aria-labelledby="qa-title">
 
 <div class="about-layout">
  <div class="about-copy reveal">
   <h2 id="qa-title">Clear records.<br>Current files.<br><span class="brand-text">Full history.</span></h2>
   <p>I’m Abdulla S, a document controller. I keep project records organised so teams can find the latest approved drawing and see exactly when it was issued.</p>
   <p>When a revision arrives, I check the title block, update the register and route the file for review. I keep earlier issues and their correspondence together so the history stays intact.</p>
  <a class="button primary resume-link" href="resume.pdf?v=ats2" download="Abdulla-S-Document-Controller.pdf"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 21h16"/></svg>Download resume (PDF)</a>
  </div>
  <div class="qa-stage">
   <canvas id="qa-model" tabindex="0" aria-label="3D particle model of a document. Drag or use the left and right arrows to rotate."></canvas>
   <div class="qa-time">
    <div><span>Received</span><output for="qa-range" aria-live="off">40 files pending</output><span>Verified</span></div>
    <input id="qa-range" type="range" min="0" max="100" value="0" aria-label="Document review progress">
   </div>
  </div>
 </div>
 <section class="process" aria-labelledby="process-title">
<p class="eyebrow">The process</p>
<h2 id="process-title">Three steps.<br>Nothing lost.</h2>
<div class="grid">
 <article class="c"><canvas id="process-1" aria-label="3D clipboard whose lines fill in before a stamp presses down"></canvas><span class="n">01 <i>/</i></span><div class="t"><h3><button type="button" aria-pressed="true">Register each file</button></h3><p>Capture the number, title, originator and date received.</p><div class="bar"><i></i></div></div></article>
 <article class="c"><canvas id="process-2" aria-label="3D glass magnifier scanning two sheets and flagging a mismatch"></canvas><span class="n">02 <i>/</i></span><div class="t"><h3><button type="button" aria-pressed="false">Verify the revision</button></h3><p>Match the file to its transmittal and flag discrepancies.</p><div class="bar"><i></i></div></div></article>
 <article class="c"><canvas id="process-3" aria-label="3D paper copies flying to three recipients who each confirm receipt"></canvas><span class="n">03 <i>/</i></span><div class="t"><h3><button type="button" aria-pressed="false">Record the issue</button></h3><p>Log the recipients, issue purpose and acknowledgement.</p><div class="bar"><i></i></div></div></article>
</div>
 </section>
</section>
<section id="work" class="section work"><div class="section-heading"><h2 class="reveal">FROM RECEIPT<br><span class="brand-text">TO HANDOVER.</span></h2><p>Three examples of how I manage<br>project documents.</p></div><div class="filters" role="group" aria-label="Filter document workflows"><button class="active" data-filter="all" aria-pressed="true">All workflows</button><button data-filter="register" aria-pressed="false">Drawings</button><button data-filter="review" aria-pressed="false">Reviews</button><button data-filter="handover" aria-pressed="false">Handover</button></div>
<?php foreach ($projects as $p): ?><article class="project reveal" data-category="<?= $p[3] ?>"><div class="project-copy"><span class="project-index"><?= $p[0] ?> <small>/ EXAMPLE SCENARIO</small></span><p class="eyebrow"><?= strtoupper($p[1]) ?></p><h3><?= nl2br(e(str_replace('\\n', "\n", $p[2]))) ?></h3><p><?= e($p[5]) ?></p><button class="text-link open-case" data-case="<?= $p[0] ?>">View workflow <span>↗</span></button></div><div class="test-visual <?= $p[3] ?>" aria-hidden="true"><div class="test-window"><div class="window-top"><span>● ● ●</span><span>DOCUMENT REGISTER</span></div><p><?= e($p[4]) ?></p><strong><?= e($p[7]) ?></strong><?php foreach ($p[8] as $i=>$row): ?><div class="test-row"><span>0<?= $i+1 ?></span><?= e($row) ?><i><?= e($p[9][$i]) ?></i></div><?php endforeach; ?><small>SAMPLE RECORD</small></small></div><span class="visual-star">✳</span></div></article><?php endforeach; ?>
</section>
<section id="services" class="section services">
 <?php require __DIR__.'/testing-strip.php'; ?>
 <h2 class="big reveal">Every file.<span>Every revision.</span></h2>
 <div class="svc">
  <div>
   <details name="qa-service" open><summary><em>01</em>Document registration</summary><p>I check incoming packages against the sender’s list before adding them to the master register.</p><ul><li>File naming</li><li>Metadata</li><li>Receipt log</li></ul><ol><li>Check file count and format</li><li>Confirm the document number</li><li>Flag missing attachments</li></ol></details>
   <details name="qa-service"><summary><em>02</em>Revision control</summary><p>I keep earlier issues traceable while making the current approved copy easy to find.</p><ul><li>Drawing history</li><li>Status codes</li><li>Superseded copies</li></ul><ol><li>Compare revision marks</li><li>Verify approval status</li><li>Update the controlled folder</li></ol></details>
   <details name="qa-service"><summary><em>03</em>Transmittals & reviews</summary><p>I route documents to the assigned reviewers and follow up on outstanding responses.</p><ul><li>Distribution lists</li><li>Due dates</li><li>Action logs</li></ul><ol><li>Confirm recipients and purpose</li><li>Issue a numbered transmittal</li><li>Record the reply and close the action</li></ol></details>
   <details name="qa-service"><summary><em>04</em>Archiving & handover</summary><p>I assemble indexed records for the team taking responsibility for the completed project.</p><ul><li>As-builts</li><li>Manuals</li><li>Warranties</li></ul><ol><li>Reconcile the handover index</li><li>Check links and signatures</li><li>File the acceptance record</li></ol></details>
  </div>
  <figure><canvas id="service-model" aria-label="3D icon for the open service"></canvas><figcaption>Open a service to see its sample checks</figcaption></figure>
 </div>
</section>

<section id="skills" class="section skill-universe" aria-labelledby="orbit-title">
 
 <h2 id="orbit-title" class="reveal">RECORDS<br><span class="brand-text">IN ORDER.</span></h2>
 <p>Select a skill to see how it fits into a project.</p>
 <div class="universe">
  <div class="orbit-word" aria-hidden="true">RECORDS</div>
  <div class="orbit-viewport" role="img" aria-label="Portrait of Abdulla S surrounded by seven document control skills">
   <img src="assets/orbit.jpg" width="493" height="669" loading="lazy" alt="">
  </div>
  <div class="orbit-info"><b>Registration</b><span>Logging incoming documents in the master register.</span></div>
 </div>
 <div class="orbit-options" role="group" aria-label="Select a document control skill"></div>
</section>
<section class="service-end">
 <h2 style="margin:0">Need help managing project records?</h2>
 <a class="button primary" href="#contact" id="cta">Request a consultation</a>
</section>
<div class="marquee second" aria-hidden="true"><div><?php for ($i=0;$i<4;$i++): ?>SUBMITTALS <span>✳</span> TRANSMITTALS <span>✳</span> HANDOVER <span>✳</span> REVISIONS <span>✳</span> ARCHIVING <span>✳</span> <?php endfor; ?></div></div>
<?php require __DIR__.'/contact.php'; ?>
</main><footer><a class="logo" href="#home">ABDULLA<span>®</span></a><span>© <?= date('Y') ?> Abdulla S</span><span>DOCUMENT CONTROLLER</span></footer>
<dialog id="case-dialog"><button class="dialog-close" aria-label="Close workflow">×</button><p class="eyebrow">EXAMPLE SCENARIO / DOCUMENT CONTROL</p><h2 id="case-title"></h2><p id="case-description"></p><ol id="case-steps"></ol><p class="dialog-note">This example uses fictional document references.</p><a class="button primary" href="#contact" id="dialog-contact">Discuss a project ↗</a></dialog>
<script type="application/json" id="case-data"><?= json_encode($projects, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
<?php require __DIR__.'/assistant.php'; ?>
</body></html>
