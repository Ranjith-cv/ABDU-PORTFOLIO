<?php if (!isset($fields)) { http_response_code(404); exit; } ?>
<section class="consult" id="contact" aria-labelledby="consult-heading">
 <div class="consult-layout">
  <div class="consult-intro">
   
   <h2 id="consult-heading">Let’s talk<br><em>documents.</em></h2>
   <p>From a single drawing revision to a full handover, tell me where your team needs support.</p>
   <div class="dossier" aria-hidden="true"><div class="folder-fallback">PROJECT FILES</div></div>
   <div class="consult-signature"><img src="assets/orbit.jpg" width="48" height="48" loading="lazy" alt=""><div><b>Abdulla S</b><small>Document Controller</small></div></div>
   <div class="consult-links">
    <?php if ($wa): ?><a href="<?= e($wa) ?>" target="_blank" rel="noopener noreferrer">WhatsApp +<?= e($phone) ?> ↗</a><?php endif; ?>
    <?php if ($profile['email']): ?><a href="mailto:<?= e($profile['email']) ?>"><?= e($profile['email']) ?> ↗</a><?php endif; ?>
    <?php foreach (['linkedin'=>'LinkedIn','github'=>'GitHub'] as $key=>$label): if ($profile[$key]): ?><a href="<?= e($profile[$key]) ?>" target="_blank" rel="noopener noreferrer"><?= $label ?> ↗</a><?php endif; endforeach; ?>
   </div>
  </div>
  <div class="consult-panel">
   <?php $draft = defined('VERCEL_PORTFOLIO') && !getenv('PORTFOLIO_DATA_DIR') && !whatsappReady(); ?>
   <form id="consult-form" action="./#contact" method="post" <?= $draft ? 'data-draft="'.e($phone).'"' : '' ?> <?= $receipt?'hidden':'' ?>>
    <input type="hidden" name="token" value="<?= e($token) ?>">
    <div class="file-tab" aria-hidden="true">DC &nbsp; / &nbsp; 05</div><h3>Your project brief</h3>
    <p class="consult-note"><?= $draft ? 'Review your brief in WhatsApp and tap Send to share it with Abdulla.' : 'Please complete all five fields.'.(whatsappReady() ? ' Your details will be shared with Abdulla via WhatsApp.' : '') ?></p>
    <div class="consult-grid">
     <?php foreach (['name'=>['Full name','text','Full name','name'],'email'=>['Work email','email','you@company.com','email'],'scope'=>['Document service'],'phone'=>['WhatsApp / phone','tel','919876543210','tel'],'project'=>['Scope and deadline']] as $key=>$label): ?>
      <div class="consult-field field-<?= $key ?>">
       <label for="consult-<?= $key ?>"><?= e($label[0]) ?><?php if($key==='project'): ?><span id="consult-count"><?= mb_strlen($fields[$key]) ?> / 500</span><?php endif; ?></label>
       <?php $attrs='id="consult-'.$key.'" name="'.$key.'" required aria-describedby="error-'.$key.'" aria-invalid="'.(isset($errors[$key])?'true':'false').'"'; ?>
       <?php if($key==='scope'): ?>
        <select <?= $attrs ?>><option value="">Select a service</option>
        <?php foreach(DOCUMENT_SCOPES as $scope): ?><option <?= $fields[$key]===$scope?'selected':'' ?>><?= e($scope) ?></option><?php endforeach; ?></select>
       <?php elseif($key==='project'): ?>
        <textarea <?= $attrs ?> rows="4" maxlength="500" placeholder="For example, we need to reconcile 120 drawings against our register before handover next month."><?= e($fields[$key]) ?></textarea>
       <?php else: ?>
        <input <?= $attrs ?> <?= $key==='phone'?'inputmode="numeric" pattern="[0-9]{7,15}" minlength="7"':($key==='name'?'pattern="[^\p{N}]*"':'') ?> type="<?= $label[1] ?>" autocomplete="<?= $label[3] ?>" maxlength="<?= ['name'=>100,'email'=>254,'phone'=>15][$key] ?>" placeholder="<?= e($label[2]) ?>" value="<?= e($fields[$key]) ?>">
       <?php endif; ?>
       <small id="error-<?= $key ?>"><?= e($errors[$key]??'') ?></small>
      </div>
     <?php endforeach; ?>
    </div>
    <p class="brief-tip">Leave out confidential names and document numbers.</p><p id="consult-error" role="alert"><?= e($message) ?></p>
    <button type="submit"><span><?= $draft ? 'Review in WhatsApp' : 'Send project brief' ?></span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
   </form>
   <div id="consult-done" tabindex="-1" <?= $receipt?'':'hidden' ?>>
    <span aria-hidden="true">✓</span><h3>Request received.</h3>
    <p>Thanks for sharing your project. Keep this reference for your records.</p>
    <strong><?= e($receipt) ?></strong><a href="./#contact">Send another request ↗</a>
   </div>
  </div>
 </div>
 <a class="consult-up" href="#home">Back to top ↑</a>
</section>
