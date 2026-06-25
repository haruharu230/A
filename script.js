// ======================================================
// BodyMake Support App
// HTML / CSS / JavaScriptだけで動く簡易版
// ======================================================

// ---------- localStorage操作 ----------

// 保存データを読み込む
function loadData(key, fallback) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
}

// 保存データを書き込む
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- アプリ全体で使うデータ ----------

let profile = loadData("profile", null);
let bodyPhoto = localStorage.getItem("bodyPhoto");
let selectedIdeal = loadData("selectedIdeal", null);
let meals = loadData("meals", []);
let workouts = loadData("workouts", []);
let posts = loadData("posts", []);

// ---------- 画面遷移 ----------

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.remove("active");
  });

  document.getElementById(screenId).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.go === screenId);
  });

  if (screenId === "homeScreen") {
    renderHome();
  }

  if (screenId === "dashboardScreen") {
    renderDashboard();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupNavigationButtons() {
  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
      showScreen(button.dataset.go);
    });
  });
}

// ---------- 初期表示 ----------

function decideFirstScreen() {
  if (!profile) {
    showScreen("profileScreen");
    return;
  }

  if (!bodyPhoto) {
    showScreen("photoScreen");
    return;
  }

  if (!selectedIdeal) {
    showScreen("idealScreen");
    return;
  }

  showScreen("homeScreen");
}

// ---------- 日付初期値 ----------

function setTodayToDateInputs() {
  const today = new Date().toISOString().split("T")[0];

  document.querySelectorAll('input[type="date"]').forEach((input) => {
    input.value = today;
  });
}

// ---------- STEP 1：プロフィール入力 ----------

function setupProfileForm() {
  if (profile) {
    document.getElementById("heightInput").value = profile.height;
    document.getElementById("weightInput").value = profile.weight;
    document.getElementById("genderInput").value = profile.gender;
    document.getElementById("ageInput").value = profile.age;
    document.getElementById("goalInput").value = profile.goal;
    document.getElementById("goalMemoInput").value = profile.memo;
  }

  document.getElementById("saveProfileButton").addEventListener("click", () => {
    const height = document.getElementById("heightInput").value;
    const weight = document.getElementById("weightInput").value;
    const gender = document.getElementById("genderInput").value;
    const age = document.getElementById("ageInput").value;
    const goal = document.getElementById("goalInput").value;
    const memo = document.getElementById("goalMemoInput").value;

    if (!height || !weight || !gender || !age || !goal) {
      alert("身長・体重・性別・年齢・目標を入力してください。");
      return;
    }

    profile = {
      height: Number(height),
      weight: Number(weight),
      gender,
      age: Number(age),
      goal,
      memo,
      savedAt: new Date().toLocaleString("ja-JP"),
    };

    saveData("profile", profile);
    showScreen("photoScreen");
  });
}

// ---------- STEP 2：写真アップロード ----------

function setupPhotoUpload() {
  const input = document.getElementById("bodyPhotoInput");
  const preview = document.getElementById("bodyPhotoPreview");

  if (bodyPhoto) {
    preview.innerHTML = `<img src="${bodyPhoto}" alt="現在の体型写真" />`;
    renderIdealImages();
  }

  input.addEventListener("change", () => {
    const file = input.files[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      bodyPhoto = event.target.result;
      localStorage.setItem("bodyPhoto", bodyPhoto);

      preview.innerHTML = `<img src="${bodyPhoto}" alt="現在の体型写真" />`;
      renderIdealImages();
    };

    reader.readAsDataURL(file);
  });

  document.getElementById("goIdealButton").addEventListener("click", () => {
    if (!bodyPhoto) {
      alert("まず写真をアップロードしてください。");
      return;
    }

    showScreen("idealScreen");
  });
}

// ---------- STEP 3：理想体型選択 ----------

function renderIdealImages() {
  const targets = [
    "idealCutImage",
    "idealBulkImage",
    "idealMaintainImage",
  ];

  targets.forEach((id) => {
    const box = document.getElementById(id);
    if (bodyPhoto) {
      box.innerHTML = `<img src="${bodyPhoto}" alt="AI生成イメージ" />`;
    }
  });
}

function setupIdealSelection() {
  const labels = {
    cut: "絞った体型",
    bulk: "筋肥大した体型",
    maintain: "健康的に維持する体型",
  };

  function updateIdealUI() {
    document.querySelectorAll(".ideal-card").forEach((card) => {
      card.classList.toggle("selected", selectedIdeal && card.dataset.ideal === selectedIdeal.type);
    });

    const message = document.getElementById("selectedIdealMessage");

    if (selectedIdeal) {
      message.textContent = `選択中の理想体型：${selectedIdeal.label}`;
    } else {
      message.textContent = "まだ理想体型は選択されていません。";
    }
  }

  document.querySelectorAll(".select-ideal-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.dataset.ideal;

      selectedIdeal = {
        type,
        label: labels[type],
        selectedAt: new Date().toLocaleString("ja-JP"),
      };

      saveData("selectedIdeal", selectedIdeal);
      updateIdealUI();
    });
  });

  document.getElementById("goHomeButton").addEventListener("click", () => {
    if (!selectedIdeal) {
      alert("理想体型を1つ選択してください。");
      return;
    }

    showScreen("homeScreen");
  });

  updateIdealUI();
}

// ---------- ホーム ----------

function renderHome() {
  const summary = document.getElementById("profileSummary");
  const title = document.getElementById("welcomeTitle");

  if (!profile) {
    summary.innerHTML = "<p>プロフィール未入力</p>";
    title.textContent = "まずはプロフィールを入力しましょう";
    return;
  }

  summary.innerHTML = `
    <p><strong>${profile.age}歳 / ${profile.gender}</strong></p>
    <p>身長：${profile.height}cm</p>
    <p>体重：${profile.weight}kg</p>
    <p>目標：${profile.goal}</p>
    <p>理想体型：${selectedIdeal ? selectedIdeal.label : "未選択"}</p>
  `;

  title.textContent = `${profile.goal}ために、今日の記録を始めましょう`;
}

// ---------- 食事管理 ----------

function setupMealForm() {
  document.getElementById("addMealButton").addEventListener("click", () => {
    const meal = {
      id: Date.now(),
      date: document.getElementById("mealDate").value,
      name: document.getElementById("mealName").value,
      calories: Number(document.getElementById("mealCalories").value),
      protein: Number(document.getElementById("mealProtein").value),
      memo: document.getElementById("mealMemo").value,
    };

    if (!meal.date || !meal.name || !meal.calories) {
      alert("日付・食事内容・摂取カロリーを入力してください。");
      return;
    }

    meals.unshift(meal);
    saveData("meals", meals);

    document.getElementById("mealName").value = "";
    document.getElementById("mealCalories").value = "";
    document.getElementById("mealProtein").value = "";
    document.getElementById("mealMemo").value = "";

    renderMeals();
    alert("食事を保存しました。");
  });
}

function renderMeals() {
  const latest = document.getElementById("latestMeals");
  const dashboard = document.getElementById("dashboardMeals");

  const html = meals.length === 0
    ? `<p class="lead">食事記録はまだありません。</p>`
    : meals.map((meal) => `
      <div class="list-item">
        <strong>${meal.date} / ${meal.name}</strong>
        <div class="meta">${meal.calories}kcal / タンパク質 ${meal.protein || 0}g</div>
        <p>${meal.memo || "メモなし"}</p>
      </div>
    `).join("");

  latest.innerHTML = html;

  if (dashboard) {
    dashboard.innerHTML = html;
  }
}

// ---------- 筋トレ記録 ----------

function setupWorkoutForm() {
  document.getElementById("addWorkoutButton").addEventListener("click", () => {
    const workout = {
      id: Date.now(),
      date: document.getElementById("workoutDate").value,
      name: document.getElementById("exerciseName").value,
      bodyPart: document.getElementById("bodyPart").value,
      weight: Number(document.getElementById("exerciseWeight").value),
      reps: Number(document.getElementById("exerciseReps").value),
      sets: Number(document.getElementById("exerciseSets").value),
    };

    if (!workout.date || !workout.name) {
      alert("日付と種目名を入力してください。");
      return;
    }

    workouts.unshift(workout);
    saveData("workouts", workouts);

    document.getElementById("exerciseName").value = "";
    document.getElementById("exerciseWeight").value = "";
    document.getElementById("exerciseReps").value = "";
    document.getElementById("exerciseSets").value = "";

    renderWorkouts();
    alert("筋トレを保存しました。");
  });
}

function renderWorkouts() {
  const latest = document.getElementById("latestWorkouts");
  const dashboard = document.getElementById("dashboardWorkouts");

  const html = workouts.length === 0
    ? `<p class="lead">筋トレ記録はまだありません。</p>`
    : workouts.map((workout) => `
      <div class="list-item">
        <strong>${workout.date} / ${workout.name}</strong>
        <div class="meta">${workout.bodyPart} / ${workout.weight || 0}kg × ${workout.reps || 0}回 × ${workout.sets || 0}セット</div>
      </div>
    `).join("");

  latest.innerHTML = html;

  if (dashboard) {
    dashboard.innerHTML = html;
  }
}

// ---------- ダッシュボード ----------

function renderDashboard() {
  document.getElementById("mealCount").textContent = `${meals.length}件`;
  document.getElementById("workoutCount").textContent = `${workouts.length}件`;
  document.getElementById("idealSummary").textContent = selectedIdeal ? selectedIdeal.label : "未選択";

  renderMeals();
  renderWorkouts();
}

function setupFeedback() {
  document.getElementById("generateFeedbackButton").addEventListener("click", () => {
    const latestMeal = meals[0];
    const latestWorkout = workouts[0];

    let feedback = "【今日の簡易フィードバック】\n\n";

    if (profile) {
      feedback += `目標：${profile.goal}\n`;
    }

    if (selectedIdeal) {
      feedback += `理想体型：${selectedIdeal.label}\n\n`;
    }

    if (!latestMeal && !latestWorkout) {
      feedback += "まだ記録がありません。まずは食事または筋トレを1つ記録してみましょう。";
      document.getElementById("feedbackBox").textContent = feedback;
      return;
    }

    if (latestMeal) {
      feedback += `食事：${latestMeal.name}を記録できています。\n`;
      if (latestMeal.protein >= 80) {
        feedback += "タンパク質量は良い意識ができています。\n";
      } else {
        feedback += "タンパク質が少なめの場合は、卵・鶏肉・魚・豆腐などを追加すると良いです。\n";
      }
    } else {
      feedback += "食事記録がないため、まずは摂取カロリーだけでも記録しましょう。\n";
    }

    if (latestWorkout) {
      feedback += `筋トレ：${latestWorkout.name}を記録できています。継続のために、重量・回数・セット数を残すのは良い習慣です。\n`;
    } else {
      feedback += "筋トレ記録がないため、今日は1種目だけでも記録してみましょう。\n";
    }

    feedback += "\n明日の行動目標：\n";

    if (selectedIdeal?.type === "cut") {
      feedback += "食事記録を継続し、摂取カロリーと歩数を意識しましょう。";
    } else if (selectedIdeal?.type === "bulk") {
      feedback += "筋トレ記録を継続し、タンパク質とトレーニング量を意識しましょう。";
    } else {
      feedback += "無理なく記録を続け、食事と運動のバランスを確認しましょう。";
    }

    document.getElementById("feedbackBox").textContent = feedback;
  });
}

// ---------- 掲示板 ----------

function setupCommunity() {
  document.getElementById("addPostButton").addEventListener("click", () => {
    const post = {
      id: Date.now(),
      name: document.getElementById("postName").value || "匿名ユーザー",
      category: document.getElementById("postCategory").value,
      content: document.getElementById("postContent").value,
      likes: 0,
      createdAt: new Date().toLocaleString("ja-JP"),
    };

    if (!post.content) {
      alert("投稿内容を入力してください。");
      return;
    }

    posts.unshift(post);
    saveData("posts", posts);

    document.getElementById("postContent").value = "";
    renderPosts();
  });
}

function renderPosts() {
  const list = document.getElementById("postList");

  if (posts.length === 0) {
    list.innerHTML = `<p class="lead">投稿はまだありません。</p>`;
    return;
  }

  list.innerHTML = posts.map((post) => `
    <div class="list-item">
      <strong>${post.name} / ${post.category}</strong>
      <div class="meta">${post.createdAt}</div>
      <p>${post.content}</p>
      <button class="small-btn" onclick="likePost(${post.id})">いいね ${post.likes}</button>
      <button class="small-btn" onclick="deletePost(${post.id})">削除</button>
    </div>
  `).join("");
}

function likePost(id) {
  posts = posts.map((post) => {
    if (post.id === id) {
      return {
        ...post,
        likes: post.likes + 1,
      };
    }

    return post;
  });

  saveData("posts", posts);
  renderPosts();
}

function deletePost(id) {
  const ok = confirm("この投稿を削除しますか？");

  if (!ok) {
    return;
  }

  posts = posts.filter((post) => post.id !== id);
  saveData("posts", posts);
  renderPosts();
}

// ---------- リセット ----------

function setupResetButton() {
  document.getElementById("resetAppButton").addEventListener("click", () => {
    const ok = confirm("保存されているプロフィール・写真・記録・投稿をすべて削除して最初から始めますか？");

    if (!ok) {
      return;
    }

    localStorage.clear();
    location.reload();
  });
}

// ---------- 初期化 ----------

function init() {
  setupNavigationButtons();
  setTodayToDateInputs();
  setupProfileForm();
  setupPhotoUpload();
  setupIdealSelection();
  setupMealForm();
  setupWorkoutForm();
  setupFeedback();
  setupCommunity();
  setupResetButton();

  renderIdealImages();
  renderMeals();
  renderWorkouts();
  renderPosts();

  decideFirstScreen();
}

init();
