
import {
  GestureRecognizer,
  FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs";

const camera = document.querySelector("#camera");
const result = document.querySelector("#result");
const score = document.querySelector("#score");
const status = document.querySelector("#status");
const startButton = document.querySelector("#start");
const stopButton = document.querySelector("#stop");

// ゲーム用のHTML要素
const playerHand = document.querySelector("#playerHand");
const computerHand = document.querySelector("#computerHand");
const battleResult = document.querySelector("#battleResult");
const battleButton = document.querySelector("#battleButton");

// スコア表示
const winCount = document.querySelector("#winCount");
const loseCount = document.querySelector("#loseCount");
const drawCount = document.querySelector("#drawCount");

// 変数
let recognizer;
let stream;
let running = false;
let frameId;
let lastTime = -1;

let player = "";

// スコア管理
let wins = 0;
let losses = 0;
let draws = 0;

// コンピューターの手
const hands = ["グー", "チョキ", "パー"];

// プレイヤーの手を更新
function updatePlayer(gesture) {

  if (gesture === "Closed_Fist") {
    player = "グー";

  } else if (gesture === "Victory") {
    player = "チョキ";

  } else if (gesture === "Open_Palm") {
    player = "パー";

  } else {
    player = "";
  }

  playerHand.textContent = player || "未認識";
}

// コンピューターの手をランダムに決める
function getComputerHand() {

  const index =
    Math.floor(Math.random() * hands.length);

  return hands[index];
}

// 勝敗を判定する
function judge(player, computer) {

  if (player === computer) {

    return "あいこ";

  } else if (

    (player === "グー" && computer === "チョキ") ||

    (player === "チョキ" && computer === "パー") ||

    (player === "パー" && computer === "グー")

  ) {

    return "勝ち";

  } else {

    return "負け";

  }
}

// スコアを表示
function showScore() {

  winCount.textContent = wins;
  loseCount.textContent = losses;
  drawCount.textContent = draws;

}

// スコアを更新
function updateScore(outcome) {

  if (outcome === "勝ち") {

    wins++;

  } else if (outcome === "負け") {

    losses++;

  } else if (outcome === "あいこ") {

    draws++;

  }

  showScore();

}

// じゃんけんゲーム
function playGame() {

  if (player === "") {

    alert("グー・チョキ・パーを出してください");

    return;

  }

  // コンピューターの手
  const computer = getComputerHand();

  // 勝敗判定
  const outcome = judge(player, computer);

  // コンピューターの手を表示
  computerHand.textContent = computer;

  // 結果を表示
  battleResult.textContent = outcome;

  // スコアを更新
  updateScore(outcome);

}

// AIモデルの準備
async function setupAI() {

  const vision =
    await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm"
    );

  recognizer =
    await GestureRecognizer.createFromOptions(vision, {

      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task"
      },

      runningMode: "VIDEO",
      numHands: 1

    });

}

// カメラの起動
async function startCamera() {

  if (running) return;

  startButton.disabled = true;
  stopButton.disabled = true;

  try {

    status.textContent = "AIモデルを準備しています…";

    if (!recognizer) {
      await setupAI();
    }

    stream =
      await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user"
        },
        audio: false
      });

    camera.srcObject = stream;
    await camera.play();

    lastTime = -1;
    running = true;

    status.textContent = "カメラ起動中";
    stopButton.disabled = false;

    detectGesture();

  } catch (error) {

    stopCamera();
    status.textContent = error.message;
    console.error(error);

  }

}

// AIによるジェスチャー認識
function detectGesture() {

  if (!running) return;

  if (
    camera.readyState >= 2 &&
    camera.currentTime !== lastTime
  ) {

    lastTime = camera.currentTime;

    const prediction =
      recognizer.recognizeForVideo(
        camera,
        performance.now()
      );

    const hand = prediction.gestures[0]?.[0];

    if (hand) {

      const gesture = hand.categoryName;

      // プレイヤーの手を保存
      updatePlayer(gesture);

      // 認識結果を日本語に変更
      if (gesture === "Closed_Fist") {

        result.textContent = "✊ グー";

      } else if (gesture === "Victory") {

        result.textContent = "✌️ チョキ";

      } else if (gesture === "Open_Palm") {

        result.textContent = "✋ パー";

      } else {

        result.textContent = "未認識";
        updatePlayer("");

      }

      // 認識精度
      score.textContent =
        Math.round(hand.score * 100) + "%";

    } else {

      result.textContent = "未認識";
      score.textContent = "";

      updatePlayer("");

    }

  }

  frameId = requestAnimationFrame(detectGesture);

}

// カメラ停止
function stopCamera() {

  running = false;

  cancelAnimationFrame(frameId);

  if (stream) {

    stream.getTracks().forEach(track => track.stop());

    stream = null;

  }

  camera.srcObject = null;

  result.textContent = "未認識";
  score.textContent = "";

  updatePlayer("");

  status.textContent = "カメラ停止中";

  startButton.disabled = false;
  stopButton.disabled = true;

}

// スコアリセット
document.querySelector("#testRock")
  .addEventListener("click", function () {

    if (running) return;

    updatePlayer("Closed_Fist");

  });

document.querySelector("#testScissors")
  .addEventListener("click", function () {

    if (running) return;

    updatePlayer("Victory");

  });

document.querySelector("#testPaper")
  .addEventListener("click", function () {

    if (running) return;

    updatePlayer("Open_Palm");

  });

// PC用テストモード
document.querySelector("#testRock")
  .addEventListener("click", function () {

    if (running) return;

    updatePlayer("Closed_Fist");

  });

document.querySelector("#testScissors")
  .addEventListener("click", function () {

    if (running) return;

    updatePlayer("Victory");

  });

document.querySelector("#testPaper")
  .addEventListener("click", function () {

    if (running) return;

    updatePlayer("Open_Palm");

  });

// 対戦ボタン
battleButton.addEventListener("click", playGame);

// カメラボタン
startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);

stopButton.disabled = true;
