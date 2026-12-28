const express = require("express");
const app= express();
const bcrypt=require("bcrypt")
const pool = require("./config/db");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.post("/insert", async(req,res)=>{
    try{
const {id,name,genre}=req.body
const result=await pool.query(
    `insert into recomended(id,name,genre) 
    values($1,$2,$3) returning *`,
    [id,name,genre]
);
res.status(201).json({
    message:"rec inserted"
});
}
    catch(error){
        res.status(500).json({error:error.message})
    }
})

app.get("/story", async(req,res)=>{
    try{
      const result= await pool.query(
        `select * from friends where status = 1 order by created_at desc`
      )
      res.status(200).json({
        message:"fetched",
        data:result.rows
      })
    }
    catch(error){
res.status(500).json({error:error.message})
    }
})

app.get("/recomended",async(req,res)=>{
     try{
        const {id}=req.body
        const result= await pool.query(
        `select * from recomended where id=$1`,[id]
      )
      res.status(200).json({
        message:"fetched",
        data:result.rows
      })
     }
     catch(error){
        res.status(500).json({error:error.message})
     }
})

app.post("/sign-up", async(req,res)=>{
try{
    const{id,name,email,password,phone_number}=req.body
    if(!name||!email||!password){
        return res.status(400).json({
            message:"enter the valid information"
        });
    }
    const exist=await pool.query("select * from insta_users where email =$1",[email])
    if(exist.rows.length>0){
        return res.status(400).json({
            message:"email already exists"
        })
    }
    const pass=await bcrypt.hash(password,10)
    const result= await pool.query(
        `insert into insta_users (id,name,email,password,phone_number) 
        values {$1,$2,$3,$4,$5} returning *`,[id,name,email,pass,phone_number]
    );
    res.status(200).json({
        message:"user added"
    })

}
catch(error){
    res.status(500).json({
        "error":error.message
    })
}
})
app.post("/test", async(req,res)=>{
    try{
      const {id,name}=req.body
      const result= await pool.query(
        `insert into insta_users(id,name,email,password,phone_number) 
        values ($1,$2) returning *`,[id,name],
       res.status(200).json({
         "message":"user created",
    })
      )
    }
    catch(error){
        res.status(500).json({
            "message":error.message,
        })
    }
})

app.post("/sign-in", async(req,res)=>{
    try{
      const {email,password}=req.body

    //email or password validation
      if(!email||!password){
        return res.status(400).json({
            message:"email and password are required"
        });
      }

  //checking user
  const result= await pool.query(
    "select * from insta_users where email= $1",[email]
  );
 if(result.rows.length === 0){
    return res.status(401).json({
        message:"user doesn't exist create new account."
    })
 }

const user=result.rows[0]
const match= await bcrypt.compare(
    password,user.password
);

if(!match){
    return res.status(401).json({
        message:"Invalid password or email."
    });
}
const token = jwt.sign(
    {id:user.id,email:user.email},
    process.env.JWT_secret,{expiresIn:"1h"}
);
    return res.status(200).json({
    message:"login success",
    token:token,
    user:{
        id:user.id,
        name:user.name,
        email:user.email

    }
})
    }
    catch(error){
        res.status(500).json({
            message:error.message,
        })
    }
})
app.get("/reels", async(req,res)=>{
    try{
      const result=await pool.query("select * from reels")
      res.status(200).json({
        reels:result.rows
      })
    }
    catch(error){
        res.status(500).json({
            message:error.message,
        })
    }
})


app.post("/post_content", async(req,res)=>{
    try{
      const {user_id,video_url,caption,}=req.body
      if(!video_url){
        return res.status(400).json({
            success:false,
            message:"content is required."
        })
      }
      const result= await pool.query
      (`insert into reels (user_id,video_url,caption) 
        values($1,$2,$3) returning *`,
        [user_id,video_url,caption])
        res.status(200).json({
            success: true,
            message:"reel uploaded",
        })

    }
    catch(error){
        res.status(500).json({
            message:error.message
        })
    }
})
app.get("/search", async(req,res)=>{
    try{
     const {id} = req.body
     if (!id || id.trim().length==0){
        return res.status(400).json({
            message:"enter valid id."  
        });
     }
     const search = `%${id.trim()}%`;
     const result = await pool.query(
        `select name from insta_users where name 
        ILIKE $1 order by name limit 10`,[search]
     )
     res.status(200).json({
        users:result.rows
     })
    }
    catch(error){
        res.status(500).json({
            message:error.message
        })
    }
})
app.post("/details",async(req,res)=>{
    try{
        const{id,name,email,phone_number}=req.body
        const result=await pool.query(
            `insert into instagram(id,name,email,phone_number) values ($1,$2,$3,$4) returning*`,[id,name,email,phone_number]

        );
        res.status(200).json({
            message:"sucess",
            data:result.rows
        });

    }
    catch(error){
        res.status(500).json({
           message:error.message 
        });
    }
    
})

module.exports = app