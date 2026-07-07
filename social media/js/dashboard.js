// =========================
// CURRENT USER
// =========================

const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
    window.location.href = "index.html";
}

document.getElementById("welcomeText").innerHTML =
`Welcome, ${currentUser.name} 👋`;


// =========================
// LOAD POSTS
// =========================

async function loadPosts() {

    const { data: posts, error } = await supabaseClient
        .from("social_posts")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.log(error);
        return;
    }

    const container = document.getElementById("postsContainer");
    container.innerHTML = "";

    for (const post of posts) {

        // Check whether current user already liked this post

        const { data: liked } = await supabaseClient
            .from("post_likes")
            .select("*")
            .eq("post_id", post.id)
            .eq("user_id", currentUser.id);

        const likedAlready = liked.length > 0;

        container.innerHTML += `

        <div class="post">

            <h3>👤 ${currentUser.name}</h3>

            <p>${post.content}</p>

            <button
                class="like-btn"
                onclick="toggleLike('${post.id}')">

                ${likedAlready ? "🤍 Unlike" : "❤️ Like"}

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
// CREATE POST
// =========================

document.getElementById("postBtn").addEventListener("click", async () => {

    const content = document.getElementById("postContent").value.trim();

    if (content === "") {

        alert("Write something!");

        return;

    }

    const { error } = await supabaseClient

        .from("social_posts")

        .insert([

            {

                user_id: currentUser.id,

                content: content,

                likes: 0

            }

        ]);

    if (error) {

        console.log(error);

        return;

    }

    document.getElementById("postContent").value = "";

    loadPosts();

});


// =========================
// TOGGLE LIKE
// =========================

async function toggleLike(postId) {

    const { data: existing } = await supabaseClient

        .from("post_likes")

        .select("*")

        .eq("post_id", postId)

        .eq("user_id", currentUser.id);
    // User has already liked → Unlike

    if (existing.length > 0) {

        await supabaseClient
            .from("post_likes")
            .delete()
            .eq("post_id", postId)
            .eq("user_id", currentUser.id);

        const { data: post } = await supabaseClient
            .from("social_posts")
            .select("likes")
            .eq("id", postId)
            .single();

        await supabaseClient
            .from("social_posts")
            .update({
                likes: Math.max((post.likes || 1) - 1, 0)
            })
            .eq("id", postId);

    }

    // User has not liked → Like

    else {

        await supabaseClient
            .from("post_likes")
            .insert([
                {
                    post_id: postId,
                    user_id: currentUser.id
                }
            ]);

        const { data: post } = await supabaseClient
            .from("social_posts")
            .select("likes")
            .eq("id", postId)
            .single();

        await supabaseClient
            .from("social_posts")
            .update({
                likes: (post.likes || 0) + 1
            })
            .eq("id", postId);

    }

    loadPosts();

}



// =========================
// SEARCH
// =========================

document.getElementById("searchBtn").addEventListener("click", () => {

    const name = document.getElementById("searchUser").value.trim();

    if (name === "") {

        alert("Enter User Name");

        return;

    }

    localStorage.setItem("searchUser", name);

    window.location.href = "search.html";

});



// =========================
// LOGOUT
// =========================

document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("currentUser");

    window.location.href = "index.html";

});



// =========================
// START
// =========================

loadPosts();