using namespace System
$ErrorActionPreference='Stop'
$base = Join-Path (Get-Location) 'data'
$bank=@{'홈'=@();'수성'=@();'금성'=@()}
$i=1
foreach($r in (Import-Csv -LiteralPath './data/questions.csv' -Encoding UTF8)){
  $i++
  $group=$r.분류
  $options=@($r.보기1,$r.보기2)
  if($r.보기3){$options+=$r.보기3}
  if(!$group -or !$bank.ContainsKey($group) -or !$r.문제 -or !$r.보기1 -or !$r.보기2 -or !$r.해설 -or $r.정답번호 -notmatch '^[123]$' -or [int]$r.정답번호 -gt $options.Count){throw "CSV $i 번째 행의 분류, 문제, 보기, 정답번호와 해설을 확인하세요."}
  $bank[$group]+= ,@($r.문제,$options,([int]$r.정답번호-1),$r.해설,$r.오답풀이)
}
foreach($group in $bank.Keys){if(!$bank[$group].Count){throw "$group 문제가 비어 있습니다."}}
$js="// Generated from data/questions.csv`r`nconst questionBank = "+(ConvertTo-Json -InputObject $bank -Depth 8 -Compress)
[IO.File]::WriteAllText((Join-Path (Join-Path (Get-Location) 'data') '../js/question-bank.js'),$js,[Text.UTF8Encoding]::new($false))
Write-Host "문제 $($i-1)개를 반영했습니다. 브라우저를 새로고침하세요."


