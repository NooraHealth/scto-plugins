// References to field elements
var mobileNumberEl = document.getElementById('mobileNumber');
var typeOfNudgeEl = document.getElementById('typeOfNudge');
var behaviourOfNudgeEl = document.getElementById('behaviourOfNudge');
var nudgeResultEl = document.getElementById('nudgeResult');

var submitBtn = document.getElementById('submit');
var result = document.getElementById('statusBox');
var reasonDiv = document.getElementById('reasonBox');
var answerState = document.getElementById('answerState');

// Plugin parameters. Blank values from the form arrive as '' and are sent as null.
function param(name) {
  var value = getPluginParameter(name);
  if (value === undefined || value === null) {
    return null;
  }
  value = String(value).trim();
  return value === '' ? null : value;
}

// URL path and query
var pTypeOfNudge = param('type_of_nudge');
var pBehaviourOfNudge = param('behaviour_of_nudge');
var pNudgeResult = param('type_of_nudge_result');
var pMessage = param('message');

// Request body
var pMobileNumber = param('mobile_number');
var pProgram = param('program');
var pOnboardingMethod = param('onboarding_method');
var pLanguage = param('language');
var pConditionArea = param('current_condition_area');
var pEdd = param('expected_date_of_delivery');
var pDischargeConfirmation = param('date_of_discharge_confirmation');
var pBabyDob = param('baby_date_of_birth');
var pUserResponse = param('user_response');

// Connection
var apiUrl = param('apiUrl');
var apiToken = param('apiToken');

var currentAnswer = fieldProperties.CURRENT_ANSWER;


function formatDate(date) {
  if (!date) {
    return null;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }
  var d = new Date(date);
  if (isNaN(d.getTime())) {
    return date;
  }
  var month = '' + (d.getMonth() + 1);
  var day = '' + d.getDate();
  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;
  return [d.getFullYear(), month, day].join('-');
}

function formatDateTime(date) {
  var d = new Date(date),
    month = '' + (d.getMonth() + 1),
    day = '' + d.getDate(),
    year = d.getFullYear(),
    hours = d.getHours(),
    minutes = d.getMinutes();

  var ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  minutes = minutes < 10 ? '0' + minutes : minutes;

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;

  return [year, month, day].join('-') + ' ' + hours + ':' + minutes + ' ' + ampm;
}

function buildUrl() {
  var base = apiUrl.replace(/\/+$/, '');
  var url = base + '/push-event/respond/' +
    encodeURIComponent(pTypeOfNudge) + '/' +
    encodeURIComponent(pBehaviourOfNudge);

  var query = [];
  if (pNudgeResult !== null) {
    query.push('result=' + encodeURIComponent(pNudgeResult));
  }
  if (pMessage !== null) {
    query.push('template=' + encodeURIComponent(pMessage));
  }
  return query.length ? url + '?' + query.join('&') : url;
}

function createPayload() {
  return {
    "mobile_number": pMobileNumber,
    "program_name": pProgram,
    "onboarding_method": pOnboardingMethod,
    "language_code": pLanguage,
    "condition_area": pConditionArea,
    "platform": "surveycto",
    "expected_date_of_delivery": formatDate(pEdd),
    "date_of_discharge_confirmation": formatDate(pDischargeConfirmation),
    "baby_date_of_birth": formatDate(pBabyDob),
    "template": pMessage,
    "user_response": pUserResponse
  };
}

// persist=false when redrawing a saved status, so the saved timestamp is kept.
function setResult(resultClass, resultText, reason, persist) {
  result.classList.remove('danger', 'success');
  result.classList.add(resultClass);
  result.innerText = resultText;
  if (reason != null) {
    reasonDiv.classList.add('reason');
    reasonDiv.innerText = reason;
    if (persist !== false) {
      var metadata = {
        "reason": reason, "timestamp": new Date()
      };
      setMetaData(JSON.stringify(metadata));
    }
  }
}

function fail(reason) {
  setResult('danger', 'Failure', reason);
  setAnswer('No');
}

// Litestar error bodies look like {"status_code": 400, "detail": "..."}
function errorDetail(request) {
  try {
    var body = JSON.parse(request.responseText);
    if (body && body.detail) {
      return String(body.detail);
    }
  } catch (e) { }
  return null;
}

function handleResponse(request) {
  var status = request.status;
  if (status >= 200 && status < 300) {
    setResult('success', 'Success', 'Follow up recorded!');
    setAnswer('Yes');
  }
  else if (status === 0) {
    fail('Network Error, please check your internet connection!');
  }
  else if (status === 400) {
    fail('Invalid request: ' + (errorDetail(request) || 'check the nudge values'));
  }
  else if (status === 401 || status === 403) {
    fail('Server rejected the API token (' + status + ')');
  }
  else if (status === 404) {
    fail('User not registered: ' + pMobileNumber);
  }
  else {
    fail('Server returned ' + status + (errorDetail(request) ? ': ' + errorDetail(request) : ''));
  }
}

function apiCall() {
  submitBtn.disabled = true;
  try {
    var request = new XMLHttpRequest();
    request.open('POST', buildUrl(), true);
    request.setRequestHeader('Accept', 'application/json');
    request.setRequestHeader('Content-Type', 'application/json');
    request.setRequestHeader('Authorization', apiToken);

    request.onreadystatechange = function () {
      if (request.readyState === 4) {
        submitBtn.disabled = false;
        handleResponse(request);
      }
    };

    request.send(JSON.stringify(createPayload()));
  } catch (error) {
    submitBtn.disabled = false;
    fail(String(error));
  }
}

function missingParams() {
  var required = {
    "type_of_nudge": pTypeOfNudge,
    "behaviour_of_nudge": pBehaviourOfNudge,
    "mobile_number": pMobileNumber,
    "apiUrl": apiUrl,
    "apiToken": apiToken
  };
  var missing = [];
  for (var key in required) {
    if (required[key] === null) {
      missing.push(key);
    }
  }
  return missing;
}

function setCurrentStatus() {
  var metadata = JSON.parse(getMetaData());
  if (metadata == null) {
    return;
  }
  if (currentAnswer == 'Yes') {
    setResult('success', 'Success', metadata['reason'], false);
  }
  else if (currentAnswer == 'No') {
    setResult('danger', 'Failure', metadata['reason'], false);
  }
  else {
    return;
  }
  answerState.innerHTML = '* Last recorded server response at ' + formatDateTime(metadata['timestamp']);
}


submitBtn.onclick = function () {
  var missing = missingParams();
  if (missing.length) {
    fail('Required plugin parameters are missing: ' + missing.join(', '));
    return;
  }
  apiCall();
};

function show(el, value) {
  if (value === null) {
    el.parentElement.style.display = 'none';
  } else {
    el.innerText = value;
  }
}

show(mobileNumberEl, pMobileNumber);
show(typeOfNudgeEl, pTypeOfNudge);
show(behaviourOfNudgeEl, pBehaviourOfNudge);
show(nudgeResultEl, pNudgeResult);
setCurrentStatus();
