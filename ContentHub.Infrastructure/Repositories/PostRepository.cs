using AutoMapper;
using ContentHub.Application.IRepositories;
using ContentHub.Application.IService;
using ContentHub.Application.Models;
using ContentHub.Application.Models.Contents;
using ContentHub.Domain.Data.Entities;
using ContentHub.Domain.SeedWorks;
using ContentHub.Infrastructure.SeedWorks;
using ContentHub.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.IO.MemoryMappedFiles;
using System.Transactions;
using static ContentHub.Domain.SeedWorks.Constant.Permissions;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;

namespace ContentHub.Infrastructure.Repositories
{
    public class PostRepository : RepositoryBase<Post, Guid>, IPostRepository
    {
        private readonly IMapper _mapper;
        private readonly IRepository<Post, Guid> _repo;
        private readonly ContentHub.Application.IService.IEmailService _emailSender;
        private readonly ILogger<PostRepository> _logger;
        public PostRepository(ContentHubDbContext context, IMapper mapper,
            IRepository<Post, Guid> repo,
            IEmailService emailSender,
            ILogger<PostRepository> logger
            ) : base(context)
        {
            _mapper = mapper;
            _repo = repo;
            _emailSender = emailSender;
            _logger = logger;
        }
        //View count by Post
        public async Task<int> IncreaseViewCountAsync(Guid postId)
        {
            var postView = await _context.Posts 
                .Where(p => p.Status == PostStatus.Published && p.IsDeleted == false && p.Id == postId).FirstOrDefaultAsync();
            if (postView == null)
            {
                throw new InvalidDataException();
            }
            postView.ViewCount++;
            await _context.SaveChangesAsync();
            return postView.ViewCount;
        }
        //Get post by view Count 
        public async Task<List<PostDto>> GetPostByViewCountAsync()
        {
            return await _context.Posts
                .Where(p => p.IsDeleted == false && p.Status == PostStatus.Published)
                .OrderByDescending(p => p.ViewCount)
                .Select(p => new PostDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Status = p.Status,
                    Slug = p.Slug,
                    IsPaid = p.IsPaid,
                    IsDeleted = p.IsDeleted,
                    Content = p.Content ?? "No content",
                    Description = p.Description,
                    DateCreated = p.DateCreated,
                    DateModified = p.DateModified,
                    CategoryName = p.Category != null ? p.Category.Name : "No Category",
                    CategorySlug = p.Category != null && !string.IsNullOrEmpty(p.Category.Slug)
                    ? p.Category.Slug
                    : "No Slug",
                    ViewCount = p.ViewCount,
                    AuthorName = p.Author != null
                            ? p.Author.GetFullName()
                            : null,
                    CoverImage = p.Picture
            .Where(pic => pic.Id == p.CoverImageId)
            .Select(pic => pic.Url)
            .FirstOrDefault(),
                    AuthorAvatar = p.Author != null ? p.Author.Avatar : "No Avatar",
                })
                .Take(10)
                .ToListAsync();

        }
        public async Task<PagedResult<PostDto>> GetPostPagedAsync(
    string? keyword,
    string? filter,
    int pageNumber = 1,
    int pageSize = 10,
    bool isAdmin = false)
        {
            keyword = keyword?.Trim();
            filter = filter?.Trim();
            pageNumber = pageNumber < 1 ? 1 : pageNumber;
            pageSize = pageSize <= 0 ? 10 : pageSize;


            var query = _context.Posts.Where(p => !p.IsDeleted).AsNoTracking();

            if (!isAdmin)
            {
                query = query.Where(p => p.Status == PostStatus.Published);
            }

            // Search
            if (!string.IsNullOrWhiteSpace(keyword))
            {
                query = query.Where(p =>
                    p.Name.Contains(keyword) ||
                    (p.Content != null && p.Content.Contains(keyword)));
            }

            // Filter by status
            if (!string.IsNullOrWhiteSpace(filter) &&
                Enum.TryParse<PostStatus>(filter, true, out var status))
            {
                query = query.Where(p => p.Status == status);
            }
            //Count comment
            var commentCounts = await _context.Comments
                .GroupBy(c => c.PostId)
                .Select(g => new
                {
                    PostId = g.Key,
                    Count = g.Count()
                })
                .ToDictionaryAsync(x => x.PostId, x => x.Count);


            // Count
            var totalCount = await query.CountAsync();

            // Data
            var items = await query
                    .OrderByDescending(p => p.DateCreated)
                    .Skip((pageNumber - 1) * pageSize)
                    .Take(pageSize)
                    .Select(p => new PostDto
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Status = p.Status,
                        Slug = p.Slug,
                        IsPaid = p.IsPaid,
                        IsDeleted = p.IsDeleted,
                        Content = p.Content ?? "No content",
                        Description = p.Description,
                        ViewCount = p.ViewCount,
                        DateCreated = p.DateCreated,
                        DateModified = p.DateModified,
                        CategoryName = p.Category != null ? p.Category.Name : "No Category",
                        CategorySlug = p.Category != null && !string.IsNullOrEmpty(p.Category.Slug)
                    ? p.Category.Slug
                    : "No Slug",

                        AuthorName = p.Author != null
                            ? p.Author.GetFullName()
                            : null,
                        CoverImage = p.Picture
            .Where(pic => pic.Id == p.CoverImageId)
            .Select(pic => pic.Url)
            .FirstOrDefault(),
                        AuthorAvatar = p.Author != null ? p.Author.Avatar : "No Avatar",
                        CommentCount = commentCounts.ContainsKey(p.Id) ? commentCounts[p.Id] : 0,
                        ListTag = p.PostTags
                        .Where(pt => pt.Tag != null)
                        .Select(pt => new TagDto
                        {
                            Name = pt.Tag != null ? pt.Tag.Name : "",
                            Slug = pt.Tag != null ? pt.Tag.Slug : "",
                        })
                        .ToList(),

                    }).ToListAsync();

            return new PagedResult<PostDto>
            {
                Results = items,
                RowCount = totalCount,
                PageSize = pageSize,
                CurrentPage = pageNumber
            };
        }
        //List post deleted
        public async Task<PagedResult<PostDto>> GetListPostDeletedAsync(string? keyword,
            string? filter,
            int pageNumber = 1,
            int pageSize = 10)
        {
            filter = filter?.Trim().ToLower();
            keyword = keyword?.Trim();
            pageNumber = pageNumber < 1 ? 1 : pageNumber;
            pageSize = pageSize <= 0 ? 10 : pageSize;
            var query = _context.Posts.Where(p => p.IsDeleted).AsNoTracking();
            if (!string.IsNullOrWhiteSpace(filter))
            {
                if (filter == "date")
                {
                    query = query.OrderBy(p => p.DateModified);
                }
                else if (filter == "newest")
                {
                    query = query.OrderByDescending(p => p.DateModified);
                }

            }
            else
            {
                query = query.OrderByDescending(p => p.DateModified);
            };
            if (!string.IsNullOrWhiteSpace(keyword))
            {
                query = query.Where(p => p.Name.Contains(keyword) ||
                (p.Author != null && (p.Author.FirstName + "" + p.Author.LastName).Contains(keyword)) ||
                (p.PostTags.Any(pt =>
            pt.Tag != null &&
            pt.Tag.Name.Contains(keyword))));
            }
            var totalCount = await query.CountAsync();
            //Data
            var items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(p => new PostDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Status = p.Status,
                    Slug = p.Slug,
                    IsPaid = p.IsPaid,
                    IsDeleted = p.IsDeleted,
                    Content = p.Content ?? "No content",
                    Description = p.Description,
                    ViewCount = p.ViewCount,
                    DateCreated = p.DateCreated,
                    DateModified = p.DateModified,
                    CategoryName = p.Category != null ? p.Category.Name : "No Category",
                    CategorySlug = p.Category != null && !string.IsNullOrEmpty(p.Category.Slug)
                    ? p.Category.Slug
                    : "No Slug",

                    AuthorName = p.Author != null
                            ? p.Author.GetFullName()
                            : null,
                    AuthorAvatar = p.Author != null ? p.Author.Avatar : "No Avatar",
                    CoverImage = p.Picture
            .Where(pic => pic.Id == p.CoverImageId)
            .Select(pic => pic.Url)
            .FirstOrDefault(),

                    ListTag = p.PostTags
                        .Where(pt => pt.Tag != null)
                        .Select(pt => new TagDto
                        {
                            Name = pt.Tag != null ? pt.Tag.Name : "",
                            Slug = pt.Tag != null ? pt.Tag.Slug : "",
                        })
                        .ToList(),
                })

                .ToListAsync();
            return new PagedResult<PostDto>
            {
                Results = items,
                RowCount = totalCount,
                PageSize = pageSize,
                CurrentPage = pageNumber
            };

        }
        //check AuthorUser
        public Task<bool> IsAuthorExisted(Guid authorId)
        {
            return _context.Users.AnyAsync(u => u.Id == authorId);
        }
        //checkName
        public Task<bool> IsNameExistsAsync(string name)
        {
            return _context.Posts.AnyAsync(p => p.Name == name);
        }
        //checkCategory
        public Task<bool> IsCategoryExisted(Guid? categoryId)
        {
            return _context.PostCategories.AnyAsync(c => c.Id == categoryId);
        }
        // Trạng thái tác giả được phép đặt khi tạo hoặc sửa bài.
        // Published và Rejected chỉ có được khi admin duyệt (Approve / ReturnBack).
        private static PostStatus ResolveAuthorStatus(PostStatus current, PostStatus? requested)
        {
            // Không gửi trạng thái thì giữ nguyên, riêng bài đã đăng mà sửa thì phải duyệt lại
            var next = requested
                ?? (current == PostStatus.Published ? PostStatus.Pending : current);

            return (current, next) switch
            {
                (PostStatus.Draft, PostStatus.Draft or PostStatus.Pending) => next,
                (PostStatus.Pending, PostStatus.Pending) => next,
                (PostStatus.Rejected, PostStatus.Draft or PostStatus.Pending) => next,
                // Sửa bài bị từ chối mà chưa gửi lại
                (PostStatus.Rejected, PostStatus.Rejected) => next,
                (PostStatus.Published, PostStatus.Pending) => next,
                _ => throw new InvalidOperationException(
                    $"Cannot change post status from {current} to {next}")
            };
        }

        // Đổi trạng thái và ghi lịch sử cùng lúc để hai nơi luôn khớp nhau
        private void ChangeStatus(Post post, PostStatus next, Guid userId, string note)
        {
            if (post.Status == next)
            {
                return;
            }
            _context.PostActivityLogs.Add(new PostActivityLog
            {
                Id = Guid.NewGuid(),
                FromStatus = post.Status,
                ToStatus = next,
                UserId = userId,
                PostId = post.Id,
                Note = note
            });
            post.Status = next;
        }

        //Create Post
        public async Task<PostDto> AddNewPostAsync(CreatePostRequest postRequest)
        {
            var status = ResolveAuthorStatus(PostStatus.Draft, postRequest.Status);
            using var transaction = await _context.Database.BeginTransactionAsync();
            var checkAuthorId = await IsAuthorExisted(postRequest.AuthorUserId);
            Console.WriteLine(checkAuthorId);
            if (!checkAuthorId)
            {
                throw new InvalidOperationException("Author invalid!!!");
            }
            //var checkCategoryId = await IsCategoryExisted(postRequest.CategoryId);
            //Console.WriteLine($"CategoryID = {checkCategoryId}");
            //if (!checkCategoryId)
            //{
            //    throw new InvalidOperationException("Post Category Invalid!!!");
            //}

            if (string.IsNullOrWhiteSpace(postRequest.Name))
            {
                throw new ArgumentException("Name is required");
            }
            var checkName = await IsNameExistsAsync(postRequest.Name);
            if (checkName)
            {
                throw new InvalidOperationException("Name already exists");
            }
            if (postRequest.Tags == null || postRequest.Tags.Length <= 0)
            {
                throw new InvalidOperationException("Tag does not null");
            }
            try
            {
                var addNewPost = _mapper.Map<Post>(postRequest);
                addNewPost.Status = PostStatus.Draft;
                await _repo.Add(addNewPost);
                await _repo.CompleteAsync();
                var postId = addNewPost.Id;
                var tagGuids = postRequest.Tags
                 .Split(',', StringSplitOptions.RemoveEmptyEntries)
                 .Select(id => Guid.Parse(id))
                 .ToList();
                var postTags = tagGuids.Select(tagId => new PostTag
                {
                    PostId = postId,
                    TagId = tagId
                }).ToList();

                await _context.PostTags.AddRangeAsync(postTags);
                if (postRequest.CoverImageId != null)
                {
                    var picture = new PostPicture
                    {
                        Id = postRequest.CoverImageId,
                        Name = $"{postRequest.Name}_cover",
                        Url = postRequest.CoverImageUrl,
                        PostId = postId,
                    };
                    await _context.AddAsync(picture);
                }
                ChangeStatus(addNewPost, status, addNewPost.AuthorUserId, "Sent for review");

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return _mapper.Map<PostDto>(addNewPost);
            }
            catch (Exception ex)
            {
                transaction.Rollback();
                throw new Exception(ex.ToString());

            }

        }

        //Check Slug is exist
        public Task<bool> IsSlugAlreadyExisted(string? slug, Guid? currentId = null)
        {
            if (currentId.HasValue)
            {
                return _context.Posts.AnyAsync(x => x.Slug == slug && x.Id != currentId.Value);
            }
            return _context.Posts.AnyAsync(x => x.Slug == slug);
        }
        //Check post existed with post Id
        public Task<bool> IsPostExisted(Guid id)
        {
            return _context.Posts.AnyAsync(p => p.Id == id);
        }


        // Get post with post Id
        public async Task<PostDto> GetPostById(Guid postId)
        {
            var post = await _context.Posts
                .Where(p => p.Id == postId)
                .Select(p => new PostDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Status = p.Status,
                    Slug = p.Slug,
                    IsPaid = p.IsPaid,
                    IsDeleted = p.IsDeleted,
                    Content = p.Content ?? "No content",
                    Description = p.Description,
                    Source = p.Source,
                    SeoDescription = p.SeoDescription,
                    ViewCount = p.ViewCount,
                    CommentCount = _context.Comments.Count(c => c.PostId == p.Id),
                    DateCreated = p.DateCreated,
                    DateModified = p.DateModified,
                    CategoryName = p.Category != null ? p.Category.Name : "No Category",
                    CategorySlug = p.Category != null && !string.IsNullOrEmpty(p.Category.Slug)
                    ? p.Category.Slug
                    : "No Slug",

                    AuthorName = p.Author != null
                            ? p.Author.GetFullName()
                            : null,
                    AuthorAvatar = p.Author != null ? p.Author.Avatar : "No Avatar",
                    CoverImage = p.Picture
            .Where(pic => pic.Id == p.CoverImageId)
            .Select(pic => pic.Url)
            .FirstOrDefault(),
                    ListTag = p.PostTags
                        .Where(pt => pt.Tag != null)
                        .Select(pt => new TagDto
                        {
                            Name = pt.Tag != null ? pt.Tag.Name : "",
                            Slug = pt.Tag != null ? pt.Tag.Slug : "",
                        })
                        .ToList(),
                }).FirstOrDefaultAsync();
            if (post == null)
            {
                throw new KeyNotFoundException("Không tìm thấy post");
            }
            return post;

        }

        //Get Post with userId (Areas User)
        public async Task<List<PostDto>> GetPostByUserId(Guid userId)
        {
            var post = await _context.Posts.Where(p => p.AuthorUserId == userId).ToListAsync();
            return _mapper.Map<List<PostDto>>(post);
        }
        //Get post by User (post lastest)
        public async Task<PostDto> GetPostByUser(Guid userId)
        {
            var postByUser = await _context.Posts.Where(p => p.AuthorUserId == userId && p.Status == PostStatus.Draft && !p.IsDeleted)
                .OrderByDescending(p => p.DateCreated)
                .FirstOrDefaultAsync();

            return _mapper.Map<PostDto>(postByUser);
        }
        //Total posts
        public async Task<int> GetTotalPostsAsync()
        {
            return await _context.Posts.Where(p => !p.IsDeleted).CountAsync();
        }

        //Get Post By User Paged (Areas User)
        public async Task<PagedResult<PostDto>> GetPostByUserPagedAsync(Guid userId, string? keyword, string? filter, int pageNumber = 1, int pageSize = 10)
        {
            if (userId == Guid.Empty)
            {
                throw new InvalidOperationException("UserId is invalid");
            }
            keyword = keyword?.Trim();
            filter = filter?.Trim();
            pageNumber = pageNumber <= 0 ? 1 : pageNumber;
            pageSize = pageSize <= 0 ? 10 : pageSize;
            var query = _context.Posts.Where(p => p.AuthorUserId == userId).AsNoTracking();
            if (!string.IsNullOrEmpty(keyword))
            {
                query = query.Where(p => p.Name.Contains(keyword) ||
                p.Content != null && p.Content.Contains(keyword) ||
                p.SeoDescription != null && p.SeoDescription.Contains(keyword));
            }
            var rowCount = await query.CountAsync();
            var postResult = await _mapper.ProjectTo<PostDto>(query)
                .OrderByDescending(p => p.DateCreated)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                                .ToListAsync();
            return new PagedResult<PostDto>
            {
                Results = postResult,
                RowCount = rowCount,
                CurrentPage = pageNumber,
                PageSize = pageSize
            };



        }

        // Approve Post (User send Post [Draft --> Approve])
        public async Task Approve(Guid postId, Guid adminId)
        {
            var post = await GetPostForReviewAsync(postId);
            if (post.Status != PostStatus.Pending)
            {
                throw new InvalidOperationException("Only pending posts can be approved");
            }
            await SaveReviewAsync(post, adminId, PostStatus.Published, null);
        }

        //Return back for User (Post invalid)
        public async Task ReturnBack(Guid postId, Guid adminId, string? note = null)
        {
            var post = await GetPostForReviewAsync(postId);
            if (post.Status != PostStatus.Pending)
            {
                throw new InvalidOperationException("Only pending posts can be rejected");
            }
            await SaveReviewAsync(post, adminId, PostStatus.Rejected, note);
        }

        // Admin đổi trạng thái bài sang bất kỳ trạng thái nào
        public async Task ChangeStatusAsync(Guid postId, Guid adminId, ChangePostStatusRequest request)
        {
            var post = await GetPostForReviewAsync(postId);
            if (request.CurrentStatus.HasValue && request.CurrentStatus != post.Status)
            {
                throw new InvalidOperationException(
                    $"This post is now {post.Status}. Reload the list and try again.");
            }
            if (request.Status == post.Status)
            {
                throw new InvalidOperationException($"This post is already {post.Status}");
            }
            if (request.Status == PostStatus.Rejected && string.IsNullOrWhiteSpace(request.Note))
            {
                throw new InvalidOperationException("Give the author a reason for rejecting this post");
            }
            await SaveReviewAsync(post, adminId, request.Status, request.Note);
        }

        private async Task<Post> GetPostForReviewAsync(Guid postId)
        {
            var post = await _context.Posts
                .Include(p => p.Author)
                .FirstOrDefaultAsync(p => p.Id == postId);

            if (post == null)
            {
                throw new KeyNotFoundException("Post not found");
            }
            if (post.IsDeleted)
            {
                throw new InvalidOperationException("Restore this post from the recycle bin first");
            }
            return post;
        }

        private async Task SaveReviewAsync(Post post, Guid adminId, PostStatus next, string? note)
        {
            var admin = await _context.Users.FindAsync(adminId)
                ?? throw new KeyNotFoundException("Admin not found");

            note = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
            ChangeStatus(post, next, admin.Id, note ?? next switch
            {
                PostStatus.Published => $"Post approved by {admin.FirstName} {admin.LastName}",
                PostStatus.Rejected => "This post is InValid",
                _ => $"Status changed by {admin.FirstName} {admin.LastName}"
            });
            // Bài và lịch sử nằm trong cùng một lần lưu nên luôn thành công hoặc thất bại cùng nhau
            await _context.SaveChangesAsync();

            await SendReviewEmailAsync(post, next, note);
        }

        // Chỉ báo cho tác giả khi bài được đăng hoặc bị từ chối
        private async Task SendReviewEmailAsync(Post post, PostStatus status, string? note)
        {
            var email = post.Author?.Email;
            if (string.IsNullOrWhiteSpace(email) ||
                status is not (PostStatus.Published or PostStatus.Rejected))
            {
                return;
            }

            // Tên, tiêu đề và lý do do người dùng nhập, phải mã hoá trước khi đưa vào HTML
            static string Encode(string? text) => global::System.Net.WebUtility.HtmlEncode(text ?? "");

            var published = status == PostStatus.Published;
            var heading = published ? "Your post has been approved" : "Your post was rejected";
            var color = published ? "#16a34a" : "#dc2626";
            var message = published
                ? "has been approved and is now publicly available on ContentHub."
                : "was reviewed and rejected by our administrator.";
            var reason = note == null
                ? ""
                : $"<p><strong>{(published ? "Note" : "Reason")}:</strong> {Encode(note).Replace("\n", "<br />")}</p>";

            try
            {
                await _emailSender.SendEmailAsync(
                    email,
                    heading,
                    $@"
                <div style='font-family: Arial, sans-serif; line-height: 1.6;'>
                    <h2 style='color: {color};'>{heading}</h2>
                    <p>Hello {Encode(post.Author?.FirstName)},</p>
                    <p>Your post <strong>{Encode(post.Name)}</strong> {message}</p>
                    {reason}
                    <hr />
                    <p style='font-size: 14px; color: gray;'>
                        Thank you for contributing to ContentHub.
                    </p>
                </div>");
            }
            catch (Exception ex)
            {
                // Trạng thái đã lưu xong, không gửi được email thì chỉ ghi log
                _logger.LogError(ex, "Cannot send review email for post {PostId}", post.Id);
            }
        }

        //Get Reason return (Detail)
        public async Task<List<string?>> GetReturnReason(Guid id)
        {
            var listReason = await _context.PostActivityLogs
             .Where(p => p.PostId == id && p.ToStatus == PostStatus.Rejected)
            .OrderByDescending(p => p.DateCreated)
            .Select(p => p.Note)
            .ToListAsync();

            return listReason;




        }

        //Post has public last (sort by DateCreated)
        public Task<bool> HasPublicInLast(Guid id)
        {
            return _context.Posts.Where(p => p.Status == PostStatus.Published && p.Id == id).AnyAsync();
        }

        //Send request from User to Admin
        public async Task SentToApprove(Guid id, Guid authorId)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null)
            {
                throw new KeyNotFoundException("Not found Post!!!");
            }
            var user = await _context.Users.FindAsync(authorId);
            if (user == null)
            {
                throw new KeyNotFoundException("Not found User!!!");
            }
            if (post.AuthorUserId != authorId)
            {
                throw new InvalidOperationException("Only the author can send this post for review");
            }
            if (post.IsDeleted || post.Status is not (PostStatus.Draft or PostStatus.Rejected))
            {
                throw new InvalidOperationException("Only draft or rejected posts can be sent for review");
            }
            ChangeStatus(post, PostStatus.Pending, authorId, $"{user.UserName} waiting for Approve");
            await _context.SaveChangesAsync();
        }


        //Update Post (User Areas)
        public async Task<PostDto> UpdatePostAsync(Guid id, CreatePostRequest postRequest)
        {
            var updatePost = await _context.Posts.FindAsync(id);

            if (updatePost == null)
            {
                throw new KeyNotFoundException("Post is not Existed");
            }
            if (updatePost.Name != postRequest.Name)
            {
                var nameExists = await IsNameExistsAsync(postRequest.Name);
                if (nameExists)
                    throw new InvalidOperationException("Name already exists");
            }
            var currentStatus = updatePost.Status;
            var nextStatus = ResolveAuthorStatus(currentStatus, postRequest.Status);
            _mapper.Map(postRequest, updatePost);
            // AutoMapper chép cả Status từ request, trả về giá trị cũ để ChangeStatus ghi đúng lịch sử
            updatePost.Status = currentStatus;
            ChangeStatus(updatePost, nextStatus, updatePost.AuthorUserId,
                nextStatus == PostStatus.Pending ? "Sent for review" : "Moved back to draft");
            await _context.SaveChangesAsync();
            return _mapper.Map<PostDto>(updatePost);

        }

        //Delete Post (User Areas or Admin)
        public async Task<int> DeletePostAsync(Guid[] ids, bool isSoftDelete)
        {
            if (ids == null || ids.Length == 0)
            {
                throw new ArgumentException("Ids cannot be empty");
            }
            var postList = await _context.Posts
                .Where(p => ids.Contains(p.Id))
                .ToListAsync();
            if (!postList.Any())
            {
                throw new KeyNotFoundException("Posts not found!!!");
            }
            int deleteCount = 0;
            foreach (var post in postList)
            {
                if (isSoftDelete)
                {
                    post.IsDeleted = true;
                }
                else
                {
                    _context.Posts.Remove(post);
                }

                deleteCount++;
            }
            await _context.SaveChangesAsync();
            return deleteCount;


        }

        //Restore deleted post
        public async Task<int> RestoreDeletedPostAsync(Guid[] ids)
        {
            if (ids == null || ids.Length == 0)
            {
                throw new ArgumentException("Post ids cannot be empty.");
            }
            int restoreCount = await _context.Posts.Where(p => ids.Contains(p.Id) && p.IsDeleted)
                .ExecuteUpdateAsync(p => p.SetProperty(x => x.IsDeleted, false));

            await _context.SaveChangesAsync();
            return restoreCount;
        }
    }


}
