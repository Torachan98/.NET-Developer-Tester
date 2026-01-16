namespace OrderService.Domain
{
    public interface IAudit
    {
        DateTime DateCreated { get; set; }
        DateTime DateModified { get; set; }
        bool IsDeleted { get; set; }
    }
}
