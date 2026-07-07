// ---------------- REGISTER ----------------

document.getElementById("registerBtn").addEventListener("click", async () => {

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if(name==="" || email==="" || password===""){
        alert("Please fill all the fields.");
        return;
    }

    // Check whether email already exists

    const { data: existingUser } = await supabaseClient
        .from("social_users")
        .select("*")
        .eq("email", email)
        .single();

    if(existingUser){

        alert("Email already registered.");
        return;

    }

    // Register User

    const { data, error } = await supabaseClient
        .from("social_users")
        .insert([
            {
                name:name,
                email:email,
                password:password
            }
        ])
        .select();

    if(error){

        alert("Registration Failed");
        console.log(error);
        return;

    }

    localStorage.setItem("currentUser",JSON.stringify(data[0]));

    alert("Registration Successful");

    window.location.href="dashboard.html";

});



// ---------------- LOGIN ----------------

document.getElementById("loginBtn").addEventListener("click", async () => {

    const email=document.getElementById("email").value.trim();
    const password=document.getElementById("password").value.trim();

    if(email==="" || password===""){

        alert("Enter Email and Password");
        return;

    }

    const { data:user, error } = await supabaseClient
        .from("social_users")
        .select("*")
        .eq("email",email)
        .single();

    if(!user){

        alert("User not found. Please Register First.");
        return;

    }

    if(user.password!==password){

        alert("Incorrect Password");
        return;

    }

    localStorage.setItem("currentUser",JSON.stringify(user));

    alert("Login Successful");

    window.location.href="dashboard.html";

});