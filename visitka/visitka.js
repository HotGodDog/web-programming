function apply() {
  document.getElementById('outOrg').textContent = document.getElementById('org').value;

  var outName = document.getElementById('outName');
  outName.textContent = document.getElementById('fio').value;
  outName.style.textAlign = document.querySelector('input[name="alignName"]:checked').value;
  outName.style.fontSize = document.querySelector('input[name="sizeName"]:checked').value;
  outName.style.color = document.querySelector('input[name="colorName"]:checked').value;

  var outPost = document.getElementById('outPost');
  outPost.textContent = document.getElementById('post').value;
  outPost.style.textAlign = document.querySelector('input[name="alignPost"]:checked').value;
  outPost.style.fontSize = document.querySelector('input[name="sizePost"]:checked').value;
  outPost.style.color = document.querySelector('input[name="colorPost"]:checked').value;

  document.getElementById('outPhone').textContent = document.getElementById('phone').value;

  var outEmail = document.getElementById('outEmail');
  if (document.getElementById('showEmail').checked) {
    outEmail.textContent = document.getElementById('email').value;
    outEmail.className = 'card-line';
  } else {
    outEmail.className = 'card-line hidden';
  }

  var outAddr = document.getElementById('outAddr');
  if (document.getElementById('showAddr').checked) {
    outAddr.textContent = document.getElementById('addr').value;
    outAddr.className = 'card-line';
  } else {
    outAddr.className = 'card-line hidden';
  }
}

apply();
