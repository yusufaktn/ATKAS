namespace Entity
{
    public abstract class BaseEntity
    {
        public int Id { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime UpdateDate { get; set; }


        public void Update()
        {
            UpdateDate = DateTime.UtcNow;
        }

    }
}
