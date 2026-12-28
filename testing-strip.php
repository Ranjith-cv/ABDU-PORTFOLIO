<?php
$testingCards = [
 ['Master Register','Document IDs & metadata','#aa98ff','#7037ec','<path d="M5 4h22v24H5zM5 11h22M12 11v17M5 18h22M5 23h22"/>'],
 ['Distribution Lists','Recipients by discipline','#49c6bf','#00a7bd','<rect x="12" y="3" width="8" height="8" rx="2"/><path d="M16 11v5M7 21v-5h18v5"/><g class="pulse"><rect x="3" y="21" width="8" height="8" rx="2"/><rect x="21" y="21" width="8" height="8" rx="2"/></g>'],
 ['Review Tracking','Due dates & reminders','#ffbd56','#f18b00','<path d="M5 24a13 13 0 1 1 22 0"/><path class="needle" d="M16 18l7-7"/><circle cx="16" cy="18" r="1"/>'],
 ['Access Control','Permissions & restrictions','#ff7287','#f02550','<path d="M16 3c4 3 8 4 11 4v9c0 6-6 11-11 13C11 27 5 22 5 16V7c3 0 7-1 11-4Z"/><path class="pulse" d="M16 10v7m0 5v.1"/>'],
 ['Drawing Control','Title blocks & issue status','#51cf85','#00ad69','<path d="M4 4h24v24H4zM4 13h11v10M20 4v10h8"/>'],
 ['Transmittals','Issue logs & receipts','#78a1ff','#2099ef','<path d="M3 7h26v18H3zM3 7l13 11L29 7"/>'],
 ['Revision Control','Version history & updates','#d28aff','#a74aec','<g class="rotate"><path d="M4 15v-2a5 5 0 0 1 5-5h18l-5-5m5 5-5 5M28 17v2a5 5 0 0 1-5 5H5l5 5m-5-5 5-5"/></g>'],
 ['Document Checks','File names & attachments','#ffba87','#ff8225','<circle cx="13" cy="13" r="9"/><path d="M20 20l9 9"/><path class="tick" d="M9 13l3 3 5-6"/>'],
 ['Submittal Logs','Review codes & comments','#91a7c2','#465b79','<path d="M12 5a6 6 0 0 1 8 0 6 6 0 0 1 7 7 6 6 0 0 1 0 8 6 6 0 0 1-7 7 6 6 0 0 1-8 0 6 6 0 0 1-7-7 6 6 0 0 1 0-8 6 6 0 0 1 7-7Z"/><path class="tick" d="M11 16l4 4 6-7"/>'],
 ['Electronic Filing','Shared folders & indexing','#55d3ec','#009ad1','<path d="M16 21H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2v3M13 21v5m-5 0h9"/><rect class="pulse" x="20" y="13" width="9" height="15" rx="2"/>'],
 ['Archiving','Superseded records','#ff8bbf','#e93c89','<path d="M3 6h26v5H3zM5 11v16h22V11M12 17h8"/>'],
 ['Final Handover','As-builts & manuals','#abda51','#72b900','<circle cx="16" cy="16" r="13"/><path class="tick" d="M10 16l4 4 8-9"/>'],
];
?>
<div class="testing-strip" aria-label="Document control services" role="region">
 <div class="strip-head">
  
  <button class="strip-toggle" type="button" aria-label="Pause service slides"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10m6-10v10"/></svg></button>
 </div>
 <?php foreach ([[0,1,2,3,4,5,6,7,8,9,10,11],[7,8,9,10,11,6,5,4,3,2,1,0]] as $row=>$order): ?>
 <div class="strip-window" <?= $row ? 'aria-hidden="true"' : '' ?>>
  <div class="strip-track">
   <ul class="strip-set">
    <?php foreach ($order as $index): [$title,$description,$light,$dark,$icon]=$testingCards[$index]; ?>
    <li class="test-tile" data-tool="<?= $index ?>" style="--light:<?= $light ?>;--dark:<?= $dark ?>;--delay:<?= -$index*.47 ?>s">
     <div class="tile-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><?= $icon ?></svg></div>
     <strong><?= e($title) ?></strong><span><?= e($description) ?></span>
    </li>
    <?php endforeach; ?>
   </ul>
  </div>
 </div>
 <?php endforeach; ?>
</div>
