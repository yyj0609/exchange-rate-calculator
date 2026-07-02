// 환율 데이터 저장
let rates = {};

// 현재 입력된 숫자 (콤마 없는 순수 숫자)
let rawValue = 10000;


// 환율 API에서 데이터 가져오기
async function fetchRates() {
    const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    const data = await res.json();

    rates['USD'] = 1;
    rates['KRW'] = data.rates.KRW;
    rates['JPY'] = data.rates.JPY;
    rates['EUR'] = data.rates.EUR;

  // 기준 시간 표시
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('update-time').textContent = h + ':' + m + ' 기준';

    updateBaseRates();
    calculate();
}


// 환율 계산
function calculate() {
    const from = document.getElementById('from').value;
    const to   = document.getElementById('to').value;

  // from → USD → to 순서로 변환
    const inUSD = rawValue / rates[from];
    const result = inUSD * rates[to];

  // 결과 표시
    document.getElementById('result').textContent = format(result, to);

  // 1단위 환율 표시
    const rate = rates[to] / rates[from];
    document.getElementById('rate-info').textContent = `1 ${from} = ${format(rate, to)} ${to}`;
}


// 숫자 포맷 (원/엔은 소수점 없이, 나머지는 2자리)
function format(num, code) {
    if (code === 'KRW' || code === 'JPY') {
    return Math.round(num).toLocaleString('ko-KR');
}
return num.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}


// 기준 환율 표 업데이트
function updateBaseRates() {
    const list = [
    { label: '🇰🇷 KRW',     value: format(rates['KRW'], 'KRW') },
    { label: '🇯🇵 JPY',     value: format(rates['JPY'], 'USD') },
    { label: '🇪🇺 EUR',     value: format(rates['EUR'], 'USD') },
    { label: '🇯🇵 100 JPY', value: format(rates['KRW'] / rates['JPY'] * 100, 'KRW') },
];

let html = '';
for (let i = 0; i < list.length; i++) {
    html += `<div class="base-row">
    <span>${list[i].label}</span>
    <span>${list[i].value}</span>
    </div>`;
}
document.getElementById('base-rates').innerHTML = html;
}


// 금액 입력할 때 콤마 자동 추가
document.getElementById('amount').addEventListener('input', function () {
  // 숫자만 추출
    const digits = this.value.replace(/[^0-9]/g, '');
    rawValue = parseInt(digits) || 0;

  // 콤마 붙여서 다시 표시
    this.value = rawValue ? rawValue.toLocaleString('ko-KR') : '';

    calculate();
});


// 통화 선택 바꾸면 다시 계산
document.getElementById('from').addEventListener('change', calculate);
document.getElementById('to').addEventListener('change', calculate);


// 스왑 버튼: from ↔ to 바꾸기
document.getElementById('swap-btn').addEventListener('click', function () {
    const fromEl = document.getElementById('from');
    const toEl   = document.getElementById('to');

    const temp = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = temp;

    calculate();
});


// 빠른 금액 버튼
const quickBtns = document.querySelectorAll('.quick-btn');
quickBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
    rawValue = parseInt(btn.dataset.amount);
    document.getElementById('amount').value = rawValue.toLocaleString('ko-KR');
    calculate();
});
});


// 시작하면 바로 환율 가져오기
fetchRates();