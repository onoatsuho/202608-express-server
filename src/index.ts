import express, { Request, Response } from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

//外部ファイルの読み込み
const fs = require('fs').promises; // ファイルシステムモジュールの読み込み
const path = require('path');     // パス操作モジュールの読み込み

app.use(express.json()); //JSON形式のデータ をサーバー側で読み取れるようにする
app.use(express.static("./public")); //静的ファイルの指定
app.set('views','./views'); //ビューのディレクトリを設定
app.use(express.urlencoded({ extended: true }));//POST通信設定

// JSONデータのファイルパスを定義
const USER_DATA_PATH = path.join(__dirname, '..' , 'data', 'users.json');
console.log(USER_DATA_PATH);

app.get('/', (req: Request, res: Response) => {
  res.send('Hello, Express + TypeScript World!');
});

//ルーティングを追加
app.get('/test', (req: Request, res: Response) => {
  const data = {
    'title' : 'タイトル',
    'lists': ['リスト1','リスト2','リスト2','リスト2']
  }
  res.render('test.ejs',data);
});

//フォームの送信
//get通信
app.get('/login', (req: Request, res: Response) => {
    res.render('login.ejs')
});
//post通信
app.post('/login', async (req: Request, res: Response) => {
    console.log(req.body);
    const data ={
      userId : req.body.userId,
      userPassword : req.body.userPassword
    }
    let users = [];
    //データの取得
    try{
      //データの取得
      const rawData = await fs.readFile(USER_DATA_PATH, 'utf-8');
      users = JSON.parse(rawData); //配列として登録
      users.push(data);//取得したデータを追加

      //データの保存
      const saveData = JSON.stringify(users, null, 2);//JSON形式に変換
      await fs.writeFile(USER_DATA_PATH, saveData , 'utf-8');//保存
    }catch(error){
      console.error("登録エラー:", error);
      res.status(500).send("サーバーエラーが発生しました");
    }
    res.render('mypage.ejs',data);
});

//アンケートページの作成
app.get('/questionnaire', (req: Request, res: Response) => {
   res.render('questionnaire.ejs');
});
app.post('/questionnaire', async (req: Request, res: Response) => {
  //データの登録処理
  console.log(req.body);
  let user = {
    "name": req.body.userName,
    "age": parseInt(req.body.userAge, 10) || 0, // 念のため空文字対策も
    "hobby" : req.body.hobby,
    "address": {
      "pref": req.body.pref || '',
      "city": req.body.city || '',
      "zip": req.body.Zip || '',
      "tel": req.body.tel || ''
    }
  }
  // JSONデータのファイルパスを定義
  const USER_Q_PATH = path.join(__dirname, '..' , 'data', 'questionnaire.json');
  try{
    //一覧読み込み
    let users = [];
    const rawData = await fs.readFile(USER_Q_PATH, 'utf-8');
    users = JSON.parse(rawData); //配列として登録
    //追加
    users.push(user);
    //保存
    const saveData = JSON.stringify(users, null, 2);//JSON形式に変換
    await fs.writeFile(USER_Q_PATH , saveData , 'utf-8');//保存
  }catch(error){
      console.error("登録エラー:", error);
      res.status(500).send("サーバーエラーが発生しました");
  }
  //ページ遷移
  res.redirect('/questionnaireThanks');
});
app.get('/questionnaireThanks', (req: Request, res: Response) => {
  res.render('questionnaireThanks.ejs');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
