import express from "express";
import dotenv from "dotenv/config";
import bodyParser from "body-parser";
import ejs from "ejs";
import axios from "axios";
import pg from "pg";
import { GoogleGenAI } from "@google/genai";



const app = express();
const port = 3000;
app.use(express.static("public"));

app.use(bodyParser.urlencoded({extended:true}));

const ai = new GoogleGenAI({});

async function main(input) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: input,
  });
  return response.text;
}

const db = new pg.Client({
    user :"postgres",
    password: process.env.DB_PASSWORD,
    host:"localhost",
    port: 5432,
    database :"books"
});
db.connect();
app.get("/",async(req,res)=>
{
    let books = await db.query("SELECT * FROM books ORDER BY id ASC");
    res.render("index.ejs",{books:books.rows});
});

app.post("/notes",(req,res)=>{
    console.log(req.body);
    res.render("partials/notes.ejs",{the_title:req.body.note_title,note_content:req.body.note_content});
});

app.get("/FAQ",(req,res)=>{
    res.send("This is the FAQ page.");
});

app.get("/add_new_book",(req,res)=>{
    res.render("partials/add-new-book.ejs");
});


app.post("/addedBook",async(req,res)=>{
    let a = req.body;
    let date = new Date();
    let date_updated= date.toLocaleDateString();
    await db.query("INSERT INTO books(title,rating,summary,notes,posting_date,isbn) VALUES($1,$2,$3,$4,$5,$6)",[a.book_title,a.book_rating,a.book_summary,a.book_notes,date_updated,a.book_ISBN]);
    let api_url = "https://covers.openlibrary.org/b/isbn/"+a.book_ISBN+"-S.jpg";
    res.redirect("/");
});

app.get("/get-ISBN",async(req,res)=>{
    res.render("partials/getISBN.ejs",{ISBN_number:''});

});

app.post("/answerToISBN",async(req,res)=>{
    let input = "Give in one word only and quickly, The ISBN number of the book "+req.body.book_name+" which on putting in the api https://covers.openlibrary.org/b/isbn/0385472579-S.jpg gives an image. If not found say not found. ";
    let a = req.body.book_name;
    let the_output = "Please try after some time.";
    try{
        the_output = await main(input);
    }
    finally{}
    
    res.render("partials/getISBN.ejs",{ISBN_number:the_output});
});

app.get("/sort-by-title",async(req,res)=>{
    let a = await db.query("SELECT * FROM books ORDER BY title ASC");
    res.render("index.ejs",{books:a.rows});
});
app.get("/sort-by-newest",async(req,res)=>{
    let b = await db.query("SELECT * FROM books ");
    res.render("index.ejs",{books:b.rows});
});
app.get("/sort-by-best",async(req,res)=>{
    let c = await db.query("SELECT * FROM books ORDER BY rating DESC");
    res.render("index.ejs",{books:c.rows});
});

app.listen(port,(req,res)=>
{
    console.log("Server listening on port 3000");
});