document.addEventListener('DOMContentLoaded', function () {
  initLanguageToggle();
  initCollapsibles();
  initTabs();
  initQuiz();
});

/* Language Toggle */
function initLanguageToggle() {
  var saved = localStorage.getItem('lang') || 'zh';
  if (saved === 'en') document.body.classList.add('en');
  updateToggleLabel();

  document.querySelectorAll('.lang-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.body.classList.toggle('en');
      var lang = document.body.classList.contains('en') ? 'en' : 'zh';
      localStorage.setItem('lang', lang);
      updateToggleLabel();
    });
  });
}

function updateToggleLabel() {
  var isEn = document.body.classList.contains('en');
  document.querySelectorAll('.lang-toggle').forEach(function (btn) {
    btn.textContent = isEn ? '切換中文' : 'English';
  });
}

/* Collapsible Sections */
function initCollapsibles() {
  document.querySelectorAll('.collapsible-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      this.classList.toggle('active');
      var content = this.nextElementSibling;
      content.classList.toggle('open');
    });
  });
}

/* Tabs */
function initTabs() {
  document.querySelectorAll('.tabs').forEach(function (tabGroup) {
    var buttons = tabGroup.querySelectorAll('.tab-btn');
    var panels = tabGroup.querySelectorAll('.tab-panel');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = this.getAttribute('data-tab');
        buttons.forEach(function (b) { b.classList.remove('active'); });
        panels.forEach(function (p) { p.classList.remove('active'); });
        this.classList.add('active');
        tabGroup.querySelector('#' + target).classList.add('active');
      });
    });
  });
}

/* Quiz System */
function initQuiz() {
  var container = document.getElementById('quiz-container');
  if (!container) return;

  var questionsData = window.quizQuestions;
  if (!questionsData || questionsData.length === 0) return;

  var shuffled = shuffle(questionsData.slice()).slice(0, 10);
  var current = 0;
  var score = 0;
  var answered = new Array(shuffled.length).fill(false);

  renderQuiz(container, shuffled, current, score, answered);
}

function shuffle(arr) {
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

function renderQuiz(container, questions, current, score, answered) {
  var isEn = document.body.classList.contains('en');
  var totalQ = questions.length;

  var html = '<div class="quiz-progress">' +
    '<span class="lang-zh">第 <strong>' + (current + 1) + '</strong> / ' + totalQ + ' 題</span>' +
    '<span class="lang-en">Question <strong>' + (current + 1) + '</strong> / ' + totalQ + '</span>' +
    '</div>';

  questions.forEach(function (q, idx) {
    html += '<div class="quiz-question' + (idx === current ? ' active' : '') + '" data-idx="' + idx + '">';
    html += '<div class="q-text"><span class="lang-zh">' + q.question_zh + '</span><span class="lang-en">' + q.question_en + '</span></div>';
    html += '<ul class="quiz-options">';
    q.options.forEach(function (opt, oi) {
      html += '<li data-answer="' + oi + '"><span class="lang-zh">' + opt.zh + '</span><span class="lang-en">' + opt.en + '</span></li>';
    });
    html += '</ul>';
    html += '<div class="quiz-explanation" id="explanation-' + idx + '"><span class="lang-zh">' + q.explanation_zh + '</span><span class="lang-en">' + q.explanation_en + '</span></div>';
    html += '</div>';
  });

  html += '<div class="quiz-nav">';
  html += '<button class="quiz-btn" id="quiz-prev" ' + (current === 0 ? 'disabled' : '') + '><span class="lang-zh">上一題</span><span class="lang-en">Previous</span></button>';
  html += '<span id="quiz-score-inline"><span class="lang-zh">得分：' + score + ' / ' + totalQ + '</span><span class="lang-en">Score: ' + score + ' / ' + totalQ + '</span></span>';
  html += '<button class="quiz-btn" id="quiz-next" ' + (current === totalQ - 1 ? 'style="display:none"' : '') + '><span class="lang-zh">下一題</span><span class="lang-en">Next</span></button>';
  html += '<button class="quiz-btn" id="quiz-finish" style="display:' + (current === totalQ - 1 ? 'inline-block' : 'none') + '"><span class="lang-zh">查看結果</span><span class="lang-en">See Results</span></button>';
  html += '</div>';

  container.innerHTML = html;

  // Bind option clicks
  container.querySelectorAll('.quiz-question').forEach(function (qDiv) {
    var idx = parseInt(qDiv.getAttribute('data-idx'));
    qDiv.querySelectorAll('.quiz-options li').forEach(function (li) {
      li.addEventListener('click', function () {
        if (answered[idx]) return;
        answered[idx] = true;
        var selected = parseInt(this.getAttribute('data-answer'));
        var correct = questions[idx].correct;
        qDiv.querySelectorAll('.quiz-options li').forEach(function (opt) {
          opt.classList.add('disabled');
          if (parseInt(opt.getAttribute('data-answer')) === correct) opt.classList.add('correct');
        });
        if (selected !== correct) {
          this.classList.add('wrong');
        } else {
          score++;
        }
        document.getElementById('quiz-score-inline').innerHTML =
          '<span class="lang-zh">得分：' + score + ' / ' + totalQ + '</span><span class="lang-en">Score: ' + score + ' / ' + totalQ + '</span>';
        updateToggleLabel();
        document.getElementById('explanation-' + idx).classList.add('show');
      });
    });
  });

  // Nav
  var totalQ2 = totalQ;
  document.getElementById('quiz-prev').addEventListener('click', function () {
    if (current > 0) { current--; showQuestion(container, current, totalQ2); }
  });
  document.getElementById('quiz-next').addEventListener('click', function () {
    if (current < totalQ2 - 1) { current++; showQuestion(container, current, totalQ2); }
  });
  document.getElementById('quiz-finish').addEventListener('click', function () {
    showFinalScore(container, score, totalQ2);
  });
}

function showQuestion(container, idx, total) {
  container.querySelectorAll('.quiz-question').forEach(function (q) { q.classList.remove('active'); });
  container.querySelectorAll('.quiz-question')[idx].classList.add('active');
  container.querySelector('.quiz-progress').innerHTML =
    '<span class="lang-zh">第 <strong>' + (idx + 1) + '</strong> / ' + total + ' 題</span>' +
    '<span class="lang-en">Question <strong>' + (idx + 1) + '</strong> / ' + total + '</span>';
  document.getElementById('quiz-prev').disabled = idx === 0;
  document.getElementById('quiz-next').style.display = idx === total - 1 ? 'none' : 'inline-block';
  document.getElementById('quiz-finish').style.display = idx === total - 1 ? 'inline-block' : 'none';
  updateToggleLabel();
}

function showFinalScore(container, score, total) {
  var pct = Math.round(score / total * 100);
  var emoji = pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '📚';
  container.innerHTML =
    '<div class="quiz-score">' +
    '<div class="score-number">' + emoji + ' ' + score + ' / ' + total + '</div>' +
    '<div class="score-label"><span class="lang-zh">正確率 ' + pct + '%</span><span class="lang-en">Accuracy ' + pct + '%</span></div>' +
    '<br><button class="quiz-btn" onclick="location.reload()"><span class="lang-zh">重新作答</span><span class="lang-en">Try Again</span></button>' +
    '</div>';
  updateToggleLabel();
}

/* SVG Tooltip Helper */
function showTooltip(evt, textZh, textEn) {
  var tooltip = document.getElementById('svg-tooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.id = 'svg-tooltip';
    tooltip.className = 'tooltip-box';
    document.body.appendChild(tooltip);
  }
  var isEn = document.body.classList.contains('en');
  tooltip.innerHTML = isEn ? textEn : textZh;
  tooltip.classList.add('show');
  var rect = evt.target.getBoundingClientRect();
  tooltip.style.left = (rect.left + rect.width / 2 - 140) + 'px';
  tooltip.style.top = (rect.bottom + 8 + window.scrollY) + 'px';
}

function hideTooltip() {
  var tooltip = document.getElementById('svg-tooltip');
  if (tooltip) tooltip.classList.remove('show');
}
