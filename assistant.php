<?php require_once __DIR__.'/gemini.php'; $aiReady = function_exists('curl_init') && geminiKey() !== ''; ?>
<div class="dock">
<?php if ($wa): ?><a class="whats" href="<?= e($wa) ?>" target="_blank" rel="noopener noreferrer" aria-label="Message Abdulla on WhatsApp"><?php else: ?><button class="whats" aria-label="WhatsApp contact information" aria-controls="chat"><?php endif; ?>
<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path fill="none" stroke="white" stroke-width="2.2" d="M4 28l1.9-6A12.2 12.2 0 1 1 10 26.4Z"/><path fill="white" d="M11 9c-1 0-2.8 1.7-2.4 4.1.6 3.8 6.1 9.6 10.9 9.5 2.4 0 3.7-2 3.6-3.5l-4.1-2-1.7 2c-2.5-1.1-4-2.7-5-4.8l1.4-1.8L12.1 9Z"/></svg>
<?php if ($wa): ?></a><?php else: ?></button><?php endif; ?>
<button class="launch" aria-expanded="false" aria-controls="chat" aria-label="Chat with Abdulla’s AI, portfolio assistant"><span class="model" data-shape="pip" aria-hidden="true"><span class="robot"><i></i></span></span></button>
</div>
<aside id="chat" hidden aria-labelledby="ai-title">
 <div class="chat-head">
  <svg class="ai-avatar" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
   <defs><linearGradient id="ai-gloss" x2="0.3" y2="1"><stop stop-color="#85868c"/><stop offset=".55" stop-color="#393a3e"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient></defs>
   <rect x="1" y="1" width="30" height="30" rx="10" fill="url(#ai-gloss)" stroke="#ffffff42"/>
   <path fill="white" d="M14 6Q15 15 23 17Q15 18 14 26Q12 18 5 17Q12 15 14 6ZM23 5Q23 9 27 10Q23 11 23 15Q22 11 18 10Q22 9 23 5Z"/>
  </svg><div><strong id="ai-title">Abdulla’s AI</strong><small><?= $aiReady ? 'Powered by Gemini' : 'Portfolio guide' ?></small></div><button aria-label="Close chat">×</button></div>
 <div class="messages" role="log" aria-label="Conversation" aria-live="polite"><p><?= $aiReady ? 'Hi, I’m Abdulla’s AI! Ask me anything. Google Gemini processes your questions and recent replies. Please leave out sensitive details.' : 'Hi, I’m Abdulla’s AI! Ask me about Abdulla’s document control services, sample workflows or contact details.' ?></p></div>
 <div class="suggestions"><button>Services</button><button>Projects</button><button>Contact</button></div>
 <form action="chat.php" method="post"><input name="message" aria-label="Message Abdulla’s AI" placeholder="Ask a question…" required maxlength="2000" autocomplete="off"><button aria-label="Send message"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 17V3M3 10l7-7 7 7"/></svg></button></form>
</aside>
