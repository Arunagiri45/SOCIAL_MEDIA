// =========================
// CURRENT USER
// =========================

const currentUser = JSON.parse(localStorage.getItem("currentUser"));



// =========================
// AUTO SEARCH
// =========================

window.onload = function () {

    const savedName = localStorage.getItem("searchUser");

    if(savedName){

        document.getElementById("searchInput").value=savedName;

        searchUser();

    }

};



document.getElementById("findBtn").addEventListener("click",searchUser);



// =========================
// SEARCH USER
// =========================

async function searchUser(){

    const searchName=document.getElementById("searchInput").value.trim();

    if(searchName===""){

        return;

    }

    const {data:user,error}=await supabaseClient

        .from("social_users")

        .select("*")

        .eq("name",searchName)

        .single();

    if(error||!user){

        document.getElementById("userName").innerHTML="User Not Found";

        document.getElementById("userEmail").innerHTML="";

        document.getElementById("totalPosts").innerHTML="";

        document.getElementById("userPosts").innerHTML="";

        return;

    }

    document.getElementById("userName").innerHTML="👤 "+user.name;

    document.getElementById("userEmail").innerHTML="📧 "+user.email;

    const {data:posts}=await supabaseClient

        .from("social_posts")

        .select("*")

        .eq("user_id",user.id)

        .order("created_at",{ascending:false});

    document.getElementById("totalPosts").innerHTML=

    "📝 Total Posts : "+posts.length;

    const container=document.getElementById("userPosts");

    container.innerHTML="";

    for(const post of posts){

        const {data:liked}=await supabaseClient

            .from("post_likes")

            .select("*")

            .eq("post_id",post.id)

            .eq("user_id",currentUser.id);

        const likedAlready=liked.length>0;

        container.innerHTML+=`

        <div class="post">

            <h3>👤 ${user.name}</h3>

            <p>${post.content}</p>

            <button

            class="like-btn"

            onclick="toggleLike('${post.id}')">

            ${likedAlready?"🤍 Unlike":"❤️ Like"}

            (${post.likes})

            </button>

            <br><br>

            <small>

            📅 ${new Date(post.created_at).toLocaleString()}

            </small>

        </div>

        `;

    }

}
// =========================
// LIKE / UNLIKE
// =========================

async function toggleLike(postId){

    const {data:existing}=await supabaseClient

        .from("post_likes")

        .select("*")

        .eq("post_id",postId)

        .eq("user_id",currentUser.id);

    if(existing.length>0){

        // UNLIKE

        await supabaseClient

            .from("post_likes")

            .delete()

            .eq("post_id",postId)

            .eq("user_id",currentUser.id);

        const {data:post}=await supabaseClient

            .from("social_posts")

            .select("likes")

            .eq("id",postId)

            .single();

        await supabaseClient

            .from("social_posts")

            .update({

                likes:Math.max((post.likes||1)-1,0)

            })

            .eq("id",postId);

    }

    else{

        // LIKE

        await supabaseClient

            .from("post_likes")

            .insert([

                {

                    post_id:postId,

                    user_id:currentUser.id

                }

            ]);

        const {data:post}=await supabaseClient

            .from("social_posts")

            .select("likes")

            .eq("id",postId)

            .single();

        await supabaseClient

            .from("social_posts")

            .update({

                likes:(post.likes||0)+1

            })

            .eq("id",postId);

    }

    searchUser();

}