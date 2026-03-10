// const express = require("express");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");
// const db = require("../db");
// const runQuery = require("../utils/runquery");
// const authMiddleware = require("../middleware/auth");
// const rolemiddleware = require("../middleware/rolemiddleware");

// const router = express.Router();
    
//     const generateToken = (user) => {
//     return jwt.sign(
//         { id: user.id, email: user.email,role:user.role},
//         process.env.jwt_secret,
//         { expiresIn: "1h" }
//     );
// };

// router.post("/signup", async (req,res)=>{
//        const { firstName, lastName, email, password, role } = req.body;


//         if (!firstName || !lastName || !email || !password || !role){
//             return res.status(400).json({message:"all fields are required"});
//         }
//             const fullName = firstName + " " + lastName;

//         db.query(
//             "select * from users where email = ?",
//             [email],
//             async(err,result)=>{
//                 if (err){
//                     return res.status(500).json({message:"database error"})
//                 }
//                 if (result.length>0){
//                     return res.status(400).json({message:"user already exist"});
//                 }

//                 const hashpass = await bcrypt.hash(password,10);

//                 db.query(
//                     "insert into users (name,email,password,role) values (?,?,?,?)",
//                     [fullName,email,hashpass,role],
//                     (err,result)=>{
//                         if(err){
//                             return res.status(500).json({message:"insert failed"});
//                         }

//                         const token = jwt.sign(
//                             {id:result.insertId,email,role},
//                             process.env.jwt_secret,
//                             {expiresIn:"1h"}
//                         );

//                         res.status(201).json({message:"signup successfull",token});
//                     }
//                 );
//             }
//         );
// });


// router.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     if (!email || !password)
//       return res.status(400).json({ message: "all fields required" });

//     const users = await runQuery(
//       "SELECT * FROM users WHERE email = ?",
//       [email]
//     );

//     if (users.length === 0)
//       return res.status(401).json({ message: "user not found" });

//     const user = users[0];
//     const match = await bcrypt.compare(password, user.password);

//     if (!match)
//       return res.status(401).json({ message: "wrong password" });

//     const token = generateToken(user);
//     res.json({ message: "login success", token });

//   } catch (err) {
//     res.status(500).json({ message: "server error" });
//   }
// });

// // 🔒 GET ALL USERS (PROTECTED)
// router.get("/users", authMiddleware, (req, res) => {
//   const sql = `
//     SELECT id, name, email, role
//     FROM users
//   `;

//   db.query(sql, (err, result) => {
//     if (err) {
//       return res.status(500).json({ message: "Database error" });
//     }

//     res.json(result); // ✅ password NOT included
//   });
// });


// router.get("/profile", authMiddleware, (req, res) => {
//   db.query(
//     "SELECT id, name, email FROM users WHERE id = ?",
//     [req.user.id],
//     (err, result) => {
//       if (err) return res.status(500).json({ message: "db error" });
//       res.json(result[0]);
//     }
//   );
// });

// const updateUser = async () => {
//   const token = localStorage.getItem("token");

//   await fetch(`http://localhost:5000/api/auth/users/${editUser.id}`, {
//     method: "PUT",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(editUser),
//   });

//   setUsers(users.map(u => (u.id === editUser.id ? editUser : u)));
//   setShowModal(false);
// };


// router.put(
//   "/users/:id",
//   authMiddleware,
//   rolemiddleware,   // 👈 ONLY MANAGER
//   (req, res) => {
//     const { name, email, role } = req.body;
//     const userId = req.params.id;

//     db.query(
//       "UPDATE users SET name=?, email=?, role=? WHERE id=?",
//       [name, email, role, userId],
//       (err) => {
//         if (err)
//           return res.status(500).json({ message: "Update failed" });

//         res.json({ message: "User updated successfully" });
//       }
//     );
//   }
// );

// // ✏️ UPDATE USER (MANAGER ONLY)
// router.put("/users/:id", authMiddleware, (req, res) => {
//   if (req.user.role !== "manager") {
//     return res.status(403).json({ message: "Access denied" });
//   }

//   const { name, email, role } = req.body;
//   const userId = req.params.id;

//   if (!name || !email || !role) {
//     return res.status(400).json({ message: "All fields required" });
//   }

//   const sql = `
//     UPDATE users
//     SET name = ?, email = ?, role = ?
//     WHERE id = ?
//   `;

//   db.query(sql, [name, email, role, userId], (err) => {
//     if (err) return res.status(500).json({ message: "Update failed" });

//     res.json({ message: "User updated successfully" });
//   });
// });


// router.delete(
//   "/users/:id",
//   authMiddleware,
//   rolemiddleware,   // 👈 ONLY MANAGER
//   (req, res) => {
//     const userId = req.params.id;

//     db.query(
//       "DELETE FROM users WHERE id=?",
//       [userId],
//       (err) => {
//         if (err)
//           return res.status(500).json({ message: "Delete failed" });

//         res.json({ message: "User deleted successfully" });
//       }
//     );
//   }
// );


// // router.post("/logout", (req, res) => {
// //         res.json({message:"logout success fully"});

// // });

// module.exports = router;



const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");
const runQuery = require("../utils/runquery");
const authMiddleware = require("../middleware/auth");
const roleMiddleware = require("../middleware/rolemiddleware");

const router = express.Router();

/* ===== TOKEN FUNCTION ===== */
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.jwt_secret,
    { expiresIn: "1h" }
  );
};

/* ================= SIGNUP ================= */
router.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password, role } = req.body;

    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const safeRole = role.toLowerCase();
    if (!["user", "manager"].includes(safeRole)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const fullName = `${firstName} ${lastName}`;

    const existing = await runQuery("SELECT * FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await runQuery(
      "INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)",
      [fullName, email, hashedPassword, safeRole]
    );

    const newUser = await runQuery("SELECT * FROM users WHERE email = ?", [email]);

    const token = generateToken(newUser[0]);

    res.status(201).json({
      message: "Signup successful",
      token,
    });

  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
});

/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const users = await runQuery("SELECT * FROM users WHERE email = ?", [email]);

    if (users.length === 0) {
      return res.status(401).json({ message: "User not found" });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    const token = generateToken(user);

    res.json({
      message: "Login successful",
      token,
    });

  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

/* ================= GET USERS ================= */
router.get("/users", authMiddleware, async (req, res) => {
  try {
    const users = await runQuery(
      "SELECT id, name, email, role FROM users"
    );

    res.json(users);

  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

/* ================= UPDATE USER ================= */
router.put("/users/:id", authMiddleware, roleMiddleware, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { name, email, role } = req.body;

    const target = await runQuery("SELECT * FROM users WHERE id=?", [userId]);

    if (target[0].role === "manager") {
      return res.status(403).json({
        message: "You cannot edit another manager",
      });
    }

    await runQuery(
      "UPDATE users SET name=?, email=?, role=? WHERE id=?",
      [name, email, role, userId]
    );

    res.json({ message: "User updated successfully" });

  } catch (err) {
    res.status(500).json({ message: "Update failed" });
  }
});

/* ================= DELETE USER ================= */
router.delete("/users/:id", authMiddleware, roleMiddleware, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    if (req.user.id === userId) {
      return res.status(400).json({
        message: "You cannot delete yourself",
      });
    }

    const target = await runQuery("SELECT * FROM users WHERE id=?", [userId]);

    if (target[0].role === "manager") {
      return res.status(403).json({
        message: "You cannot delete another manager",
      });
    }

    await runQuery("DELETE FROM users WHERE id=?", [userId]);

    res.json({ message: "User deleted successfully" });

  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;

