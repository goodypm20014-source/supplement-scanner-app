const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Like = require('../models/Like');

// Get all posts (Feed)
exports.getFeed = async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    
    const posts = await Post.findAll({
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'rating']
        },
        {
          model: Comment,
          include: [{
            model: User,
            as: 'author',
            attributes: ['id', 'name']
          }]
        },
        {
          model: Like,
          attributes: ['userId']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: posts,
      count: posts.length
    });
  } catch (error) {
    console.error('Error fetching feed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create new post
exports.createPost = async (req, res) => {
  try {
    const { content, type, supplementName, brand, rating, category } = req.body;
    const userId = req.user.id; // From auth middleware

    if (!content) {
      return res.status(400).json({ success: false, error: 'Content is required' });
    }

    const post = await Post.create({
      userId,
      content,
      type: type || 'text',
      supplementName,
      brand,
      rating,
      category
    });

    const postWithAuthor = await Post.findByPk(post.id, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'rating']
        }
      ]
    });

    res.status(201).json({
      success: true,
      data: postWithAuthor
    });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, supplementName, brand, rating, category } = req.body;
    const userId = req.user.id;

    const post = await Post.findByPk(id);

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    if (post.userId !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    await post.update({
      content,
      supplementName,
      brand,
      rating,
      category
    });

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Error updating post:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const post = await Post.findByPk(id);

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    if (post.userId !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    await post.destroy();

    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Like post
exports.likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const post = await Post.findByPk(id);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const existingLike = await Like.findOne({ where: { postId: id, userId } });
    
    if (existingLike) {
      return res.status(400).json({ success: false, error: 'Already liked' });
    }

    await Like.create({ postId: id, userId });
    await post.increment('likesCount');

    res.json({ success: true, message: 'Post liked' });
  } catch (error) {
    console.error('Error liking post:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Unlike post
exports.unlikePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const post = await Post.findByPk(id);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const like = await Like.findOne({ where: { postId: id, userId } });
    
    if (!like) {
      return res.status(400).json({ success: false, error: 'Not liked yet' });
    }

    await like.destroy();
    await post.decrement('likesCount');

    res.json({ success: true, message: 'Post unliked' });
  } catch (error) {
    console.error('Error unliking post:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Add comment
exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, imageUri } = req.body;
    const userId = req.user.id;

    if (!content) {
      return res.status(400).json({ success: false, error: 'Content is required' });
    }

    const post = await Post.findByPk(id);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const comment = await Comment.create({
      postId: id,
      userId,
      content,
      imageUri
    });

    await post.increment('commentsCount');

    const commentWithAuthor = await Comment.findByPk(comment.id, {
      include: [{
        model: User,
        as: 'author',
        attributes: ['id', 'name']
      }]
    });

    res.status(201).json({
      success: true,
      data: commentWithAuthor
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
