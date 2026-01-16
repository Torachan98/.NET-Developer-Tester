using IdentityCore.Services;
using OrderService.Infrastructure;
using OrderService.Infrastructure.BackgroundServices;
using OrderService.Infrastructure.BackgroundServices.Order;
using OrderService.Infrastructure.BackgroundServices.Product;
using OrderService.Infrastructure.Middlewares;
using System.Reflection;


var builder = WebApplication.CreateBuilder(args);
//var policyName = "OrderService_Policy";

//builder.Services.AddCors(options =>
//{
//    options.AddPolicy(policyName, policy =>
//    {
//        policy
//            .WithOrigins("http://localhost:5173") // frontend URL
//            .AllowAnyHeader()
//            .AllowAnyMethod()
//            .AllowCredentials(); // only if using cookies/auth
//    });
//});

// Add services to the container.
builder.Services
    .AddInfrastructure(builder.Configuration["ConnectionStringDbWrite:AppWriteDbContext"], builder.Configuration["ConnectionStringDbRead:AppReadDbContext"])
    .AddApplication()
    .AddRepositoties()
    .AddRabbitMQ(builder.Configuration);


builder.Services.AddGrpcClient<Identity.IdentityClient>(o =>
{
    o.Address = new Uri("https://localhost:5001");
});

builder.Services.AddLogging(builder => builder.AddConsole());
builder.Services.AddTransient<GlobalHandlerMiddleware>();

builder.Services.AddHostedService<ProductCreatedConsumer>();
builder.Services.AddHostedService<OrderCreatedConsumer>();
builder.Services.AddHostedService<OrderUpdatedConsumer>();
builder.Services.AddHostedService<OutboxPublisher>();


builder.Services.AddControllers();
builder.Services.AddHttpContextAccessor();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    var xmlFilename = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    c.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, xmlFilename));
});

var app = builder.Build();

// Configure the HTTP request pipeline.

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseCors(policyName);

app.UseHttpsRedirection();

app.UseMiddleware<AuthenticationMiddleware>();

app.UseMiddleware<GlobalHandlerMiddleware>();

app.UseAuthorization();

app.MapControllers();

app.Run();
